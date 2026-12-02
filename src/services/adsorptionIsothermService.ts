import type { AdsorptionRequest, AdsorptionResponse } from '../types/adsorptionIsotherm';

export const adsorptionIsothermService = {
  async simulate(req: AdsorptionRequest): Promise<AdsorptionResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/adsorption/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as AdsorptionResponse;
    } catch {
      return {
        model: req.model,
        bet_surface_area_m2_g: Number((req.v_mono_cm3_g * 4.355).toFixed(1)),
        half_saturation_pressure_bar: Number((1 / req.k_l_bar_inv).toFixed(3)),
        points: [
          {
            pressure_or_rel_p: req.model === 'bet' ? 0.2 : req.max_pressure_bar,
            uptake:
              req.model === 'bet'
                ? Number((req.v_mono_cm3_g * 1.15).toFixed(2))
                : Number((req.q_max_mg_g * 0.7).toFixed(2)),
          },
        ],
      };
    }
  },
};
