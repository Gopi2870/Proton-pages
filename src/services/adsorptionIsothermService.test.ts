import { describe, expect, it } from 'vitest';
import { adsorptionIsothermService } from './adsorptionIsothermService';

describe('adsorptionIsothermService', () => {
  it('computes BET surface area and isotherm points via fallback', async () => {
    const res = await adsorptionIsothermService.simulate({
      model: 'bet',
      q_max_mg_g: 120,
      k_l_bar_inv: 2.5,
      k_f: 35,
      n_freundlich: 2.2,
      c_bet: 85,
      v_mono_cm3_g: 50,
      max_pressure_bar: 1.0,
    });
    expect(res.bet_surface_area_m2_g).toBe(217.8);
    expect(res.points.length).toBeGreaterThanOrEqual(1);
  });
});
