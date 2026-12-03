import { describe, it, expect } from 'vitest';
import { simulateMsmpr } from './msmprService';

describe('msmprService', () => {
  it('computes dominant crystal size and magma density', async () => {
    const res = await simulateMsmpr({
      growth_rate_um_min: 2.5,
      residence_time_min: 45,
      nucleation_rate_num_m3_min: 1e8,
      crystal_density_kg_m3: 1770,
      shape_factor_kv: 0.5236,
    });
    expect(res.dominant_crystal_size_um).toBe(337.5);
    expect(res.mean_crystal_size_um).toBe(450);
    expect(res.magma_density_kg_m3).toBeGreaterThan(0);
  });
});
