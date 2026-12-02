import { describe, expect, it } from 'vitest';
import { ionExchangeService } from './ionExchangeService';

describe('ionExchangeService', () => {
  it('simulates Thomas breakthrough curve via fallback', async () => {
    const res = await ionExchangeService.simulate({
      resin_capacity_eq_l: 1.9,
      bed_volume_l: 50,
      flow_rate_l_min: 10,
      inlet_hardness_eq_l: 0.008,
      thomas_k_l_eq_min: 0.8,
    });
    expect(res.stoichiometric_time_min).toBeGreaterThan(res.breakthrough_time_5pct_min);
    expect(res.bed_volumes_treated).toBeGreaterThan(50);
    expect(res.curve.length).toBe(13);
  });
});
