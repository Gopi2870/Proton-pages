import type {
  FiltrationTimePoint,
  RotaryFiltrationRequest,
  RotaryFiltrationResponse,
} from '../types/rotaryFiltration';

export function simulateRotaryFiltrationFallback(
  req: RotaryFiltrationRequest
): RotaryFiltrationResponse {
  const dp = req.pressure_drop_pa;
  const c = req.slurry_conc_kg_m3;
  const mu = req.filtrate_viscosity_pas;
  const alpha = req.alpha_0 * Math.pow(dp / 100000.0, req.compressibility_s);

  const kP = (mu * alpha * c) / dp;
  const b = (mu * req.medium_resistance_rm) / dp;

  const tCycle = 60.0 / req.drum_speed_rpm;
  const tFilt = tCycle * req.submergence_fraction;

  const disc = b * b + 2.0 * kP * tFilt;
  const vFilt = (-b + Math.sqrt(disc)) / kP;

  const filtrateRateM3H = ((vFilt * req.drum_area_m2) / tCycle) * 3600.0;
  const dryCakeRateKgH = filtrateRateM3H * c;

  const curve: FiltrationTimePoint[] = [];
  const steps = 12;
  for (let i = 1; i <= steps; i += 1) {
    const tI = (tFilt * i) / steps;
    const vI = (-b + Math.sqrt(b * b + 2.0 * kP * tI)) / kP;
    curve.push({
      time_s: Number(tI.toFixed(2)),
      filtrate_vol_per_area_m: Number(vI.toFixed(5)),
      t_over_v_s_m: Number((tI / Math.max(vI, 1e-9)).toFixed(2)),
    });
  }

  return {
    specific_cake_resistance_m_kg: Number(alpha.toFixed(2)),
    cycle_time_s: Number(tCycle.toFixed(2)),
    filtration_time_s: Number(tFilt.toFixed(2)),
    filtrate_rate_m3_h: Number(filtrateRateM3H.toFixed(3)),
    dry_cake_rate_kg_h: Number(dryCakeRateKgH.toFixed(2)),
    curve,
  };
}

export const rotaryFiltrationService = {
  async simulate(req: RotaryFiltrationRequest): Promise<RotaryFiltrationResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/rotary-filtration/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as RotaryFiltrationResponse;
    } catch {
      return simulateRotaryFiltrationFallback(req);
    }
  },
};
