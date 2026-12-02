import type { PipeFlowCurvePoint, PipeFlowRequest, PipeFlowResponse } from '../types/pipeFlow';

const G = 9.80665;

function frictionFactor(re: number, relRough: number): number {
  if (re < 2300.0) return 64.0 / Math.max(re, 1.0);
  const term = Math.pow(relRough / 3.7, 1.11) + 6.9 / re;
  const invSqrtF = -1.8 * Math.log10(Math.max(1e-12, term));
  return 1.0 / (invSqrtF * invSqrtF);
}

export function simulatePipeFlowFallback(req: PipeFlowRequest): PipeFlowResponse {
  const d = req.pipe_diameter_m;
  const area = (Math.PI * d * d) / 4.0;
  const relRough = req.roughness_m / d;

  const calcPoint = (q: number) => {
    const v = q / area;
    const re = (req.fluid_density_kgm3 * v * d) / req.fluid_viscosity_pas;
    const f = frictionFactor(re, relRough);
    const dp = f * (req.pipe_length_m / d) * 0.5 * req.fluid_density_kgm3 * v * v;
    const head = dp / (req.fluid_density_kgm3 * G);
    const powerKw = (q * dp) / req.pump_efficiency / 1000.0;
    return { v, re, f, dp, head, powerKw };
  };

  const main = calcPoint(req.volumetric_flow_m3_s);
  let regime = 'Turbulent (Re >= 4000)';
  if (main.re < 2300.0) regime = 'Laminar (Re < 2300)';
  else if (main.re < 4000.0) regime = 'Transitional (2300 <= Re < 4000)';

  const curve: PipeFlowCurvePoint[] = [];
  for (let i = 1; i <= 10; i += 1) {
    const qI = req.volumetric_flow_m3_s * (0.2 * i);
    const pt = calcPoint(qI);
    curve.push({
      flow_m3_s: Number(qI.toFixed(5)),
      head_loss_m: Number(pt.head.toFixed(3)),
      pump_power_kw: Number(pt.powerKw.toFixed(3)),
    });
  }

  return {
    velocity_ms: Number(main.v.toFixed(3)),
    reynolds_number: Number(main.re.toFixed(1)),
    flow_regime: regime,
    friction_factor_f: Number(main.f.toFixed(5)),
    pressure_drop_pa: Number(main.dp.toFixed(1)),
    head_loss_m: Number(main.head.toFixed(3)),
    pump_power_kw: Number(main.powerKw.toFixed(3)),
    curve,
  };
}

export const pipeFlowService = {
  async simulate(req: PipeFlowRequest): Promise<PipeFlowResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/pipe-flow/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as PipeFlowResponse;
    } catch {
      return simulatePipeFlowFallback(req);
    }
  },
};
