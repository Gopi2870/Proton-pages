import type { EffectPoint, EvaporatorRequest, EvaporatorResponse } from '../types/evaporatorDesign';

const LATENT_HEAT_KJ_KG = 2257.0;

export function simulateEvaporatorFallback(req: EvaporatorRequest): EvaporatorResponse {
  const xf = req.feed_solids_frac;
  const xp = Math.max(xf + 0.05, req.product_solids_frac);
  const f = req.feed_flow_kg_h;

  const productFlow = f * (xf / xp);
  const totalEvap = f - productFlow;
  const n = req.num_effects;
  const economy = 0.85 * n;
  const steamKgH = totalEvap / economy;

  const dtTotal = Math.max(5.0, req.steam_temp_c - req.condenser_temp_c - 2.5 * n);
  const dtEff = dtTotal / n;
  const qWatts = (steamKgH / 3600.0) * LATENT_HEAT_KJ_KG * 1000.0;
  const areaM2 = qWatts / (req.overall_u_w_m2_k * dtEff);

  const effects: EffectPoint[] = [];
  const evapEach = totalEvap / n;
  for (let i = 1; i <= n; i += 1) {
    const tI = req.steam_temp_c - i * dtEff;
    const xI = (f * xf) / Math.max(1.0, f - i * evapEach);
    effects.push({
      effect: i,
      temp_c: Number(tI.toFixed(2)),
      solids_frac: Number(xI.toFixed(4)),
      evap_kg_h: Number(evapEach.toFixed(1)),
    });
  }

  return {
    total_evaporation_kg_h: Number(totalEvap.toFixed(1)),
    product_flow_kg_h: Number(productFlow.toFixed(1)),
    steam_consumption_kg_h: Number(steamKgH.toFixed(1)),
    steam_economy: Number(economy.toFixed(2)),
    area_per_effect_m2: Number(areaM2.toFixed(2)),
    effects,
  };
}

export const evaporatorDesignService = {
  async simulate(req: EvaporatorRequest): Promise<EvaporatorResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/evaporator-design/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as EvaporatorResponse;
    } catch {
      return simulateEvaporatorFallback(req);
    }
  },
};
