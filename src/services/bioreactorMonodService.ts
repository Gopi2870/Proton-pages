import type {
  BioreactorMonodRequest,
  BioreactorMonodResponse,
  ChemostatCurvePoint,
} from '../types/bioreactorMonod';

export function simulateBioreactorMonodFallback(
  req: BioreactorMonodRequest
): BioreactorMonodResponse {
  const muMax = req.mu_max_h_inv;
  const ks = req.ks_g_l;
  const yxs = req.yield_yxs;
  const s0 = req.feed_substrate_s0_g_l;
  const d = req.dilution_rate_h_inv;

  const dCrit = muMax * (s0 / (ks + s0));
  const dOpt = muMax * (1.0 - Math.sqrt(ks / (ks + s0)));
  const washout = d >= dCrit;

  let sSs = s0;
  let xSs = 0.0;
  if (!washout && d < muMax) {
    sSs = (ks * d) / (muMax - d);
    xSs = Math.max(0.0, yxs * (s0 - sSs));
  }

  const prod = d * xSs;
  const curve: ChemostatCurvePoint[] = [];
  const steps = 14;
  for (let i = 1; i <= steps; i += 1) {
    const dI = (dCrit * 1.05 * i) / steps;
    let sI = s0;
    let xI = 0.0;
    if (dI < dCrit && dI < muMax) {
      sI = (ks * dI) / (muMax - dI);
      xI = Math.max(0.0, yxs * (s0 - sI));
    }
    curve.push({
      dilution_rate: Number(dI.toFixed(4)),
      biomass_x_g_l: Number(xI.toFixed(3)),
      substrate_s_g_l: Number(sI.toFixed(3)),
      productivity_g_l_h: Number((dI * xI).toFixed(3)),
    });
  }

  return {
    d_critical_h_inv: Number(dCrit.toFixed(4)),
    d_optimal_h_inv: Number(dOpt.toFixed(4)),
    washout,
    steady_substrate_g_l: Number(sSs.toFixed(4)),
    steady_biomass_g_l: Number(xSs.toFixed(3)),
    biomass_productivity_g_l_h: Number(prod.toFixed(3)),
    curve,
  };
}

export const bioreactorMonodService = {
  async simulate(req: BioreactorMonodRequest): Promise<BioreactorMonodResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/bioreactor-monod/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as BioreactorMonodResponse;
    } catch {
      return simulateBioreactorMonodFallback(req);
    }
  },
};
