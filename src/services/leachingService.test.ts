import { describe, it, expect } from 'vitest';
import { simulateLeaching } from './leachingService';

describe('leachingService', () => {
  it('computes shrinking-core conversion and core radius', async () => {
    const res = await simulateLeaching({
      particle_radius_mm: 2.0,
      effective_diffusivity_m2_s: 1.5e-9,
      reactant_conc_mol_m3: 1000,
      solid_density_mol_m3: 25000,
      stoich_coeff_b: 1.0,
      reaction_time_min: 30,
    });
    expect(res.tau_complete_min).toBeGreaterThan(0);
    expect(res.conversion_fraction).toBeGreaterThan(0);
    expect(res.unreacted_core_radius_mm + res.ash_layer_thickness_mm).toBeCloseTo(2.0, 2);
  });
});
