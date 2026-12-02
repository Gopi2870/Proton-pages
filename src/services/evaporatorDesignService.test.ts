import { describe, expect, it } from 'vitest';
import { evaporatorDesignService } from './evaporatorDesignService';

describe('evaporatorDesignService', () => {
  it('simulates multiple-effect evaporator steam economy via fallback', async () => {
    const res = await evaporatorDesignService.simulate({
      feed_flow_kg_h: 10000,
      feed_solids_frac: 0.1,
      product_solids_frac: 0.5,
      num_effects: 3,
      steam_temp_c: 135,
      condenser_temp_c: 55,
      overall_u_w_m2_k: 1800,
    });

    expect(res.total_evaporation_kg_h).toBe(8000);
    expect(res.product_flow_kg_h).toBe(2000);
    expect(res.steam_economy).toBeGreaterThan(2);
    expect(res.effects.length).toBe(3);
  });
});
