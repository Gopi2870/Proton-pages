import type {
  ProcessControlRequest,
  ProcessControlResponse,
  ProcessControlTimePoint,
} from '../types/processControl';

function computeTuning(req: ProcessControlRequest): { kc: number; tauI: number; tauD: number } {
  const kp = req.process_gain_kp;
  const tau = req.time_constant_tau_s;
  const theta = Math.max(0.5, req.dead_time_theta_s);

  if (req.tuning_rule === 'ziegler_nichols') {
    return {
      kc: (1.2 * tau) / (kp * theta),
      tauI: 2.0 * theta,
      tauD: 0.5 * theta,
    };
  }
  if (req.tuning_rule === 'imc') {
    const tauC = Math.max(0.8 * theta, 0.25 * tau);
    return {
      kc: (tau + 0.5 * theta) / (kp * (tauC + 0.5 * theta)),
      tauI: tau + 0.5 * theta,
      tauD: (tau * theta) / (2.0 * tau + theta),
    };
  }
  return {
    kc: req.manual_kc,
    tauI: req.manual_tau_i_s,
    tauD: req.manual_tau_d_s,
  };
}

export function simulateProcessControlFallback(req: ProcessControlRequest): ProcessControlResponse {
  const { kc, tauI, tauD } = computeTuning(req);
  const dt = 0.5;
  const steps = Math.floor(req.sim_duration_s / dt);
  const delaySteps = Math.max(0, Math.round(req.dead_time_theta_s / dt));
  const delayBuf = new Array<number>(delaySteps + 1).fill(0);

  let y = 0;
  let integral = 0;
  let prevErr = req.setpoint_step;
  let iae = 0;
  let itae = 0;
  let maxY = 0;
  let settlingTime = req.sim_duration_s;

  const trajectory: ProcessControlTimePoint[] = [];
  const sampleEvery = Math.max(1, Math.floor(steps / 40));

  for (let i = 0; i <= steps; i += 1) {
    const t = i * dt;
    const sp = req.setpoint_step;
    const err = sp - y;
    iae += Math.abs(err) * dt;
    itae += t * Math.abs(err) * dt;

    if (y > maxY) maxY = y;
    if (Math.abs(err) > 0.02 * sp) settlingTime = t;

    const pTerm = kc * err;
    integral += (kc / tauI) * err * dt;
    const dTerm = i > 0 ? kc * tauD * ((err - prevErr) / dt) : 0;
    prevErr = err;

    const u = Math.max(0, Math.min(100, pTerm + integral + dTerm));
    delayBuf.push(u);
    const uDelayed = delayBuf.shift() ?? 0;

    if (i % sampleEvery === 0 || i === steps) {
      trajectory.push({
        time_s: Number(t.toFixed(2)),
        setpoint: Number(sp.toFixed(3)),
        process_variable: Number(y.toFixed(4)),
        controller_output: Number(u.toFixed(3)),
      });
    }

    const dy = ((req.process_gain_kp * uDelayed - y) / req.time_constant_tau_s) * dt;
    y += dy;
  }

  const overshootPct = Math.max(0, ((maxY - req.setpoint_step) / req.setpoint_step) * 100);

  return {
    tuning_rule: req.tuning_rule,
    kc: Number(kc.toFixed(4)),
    tau_i_s: Number(tauI.toFixed(2)),
    tau_d_s: Number(tauD.toFixed(2)),
    overshoot_pct: Number(overshootPct.toFixed(2)),
    settling_time_s: Number(settlingTime.toFixed(1)),
    iae: Number(iae.toFixed(2)),
    itae: Number(itae.toFixed(1)),
    trajectory,
  };
}

export const processControlService = {
  async simulate(req: ProcessControlRequest): Promise<ProcessControlResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/process-control/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as ProcessControlResponse;
    } catch {
      return simulateProcessControlFallback(req);
    }
  },
};
