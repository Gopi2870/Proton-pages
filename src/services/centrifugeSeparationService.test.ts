import { describe, expect, it } from 'vitest';
import { centrifugeSeparationService } from './centrifugeSeparationService';

describe('centrifugeSeparationService', () => {
  it('simulates tubular-bowl centrifuge Sigma factor via fallback', async () => {
    const res = await centrifugeSeparationService.simulate({
      bowl_radius_m: 0.075,
      liquid_inner_radius_m: 0.035,
      bowl_length_m: 0.75,
      speed_rpm: 12000,
      particle_density_kgm3: 1450,
      fluid_density_kgm3: 1000,
      fluid_viscosity_pas: 0.0012,
      feed_flow_l_min: 15,
    });

    expect(res.relative_centrifugal_force_g).toBeGreaterThan(10000);
    expect(res.sigma_factor_m2).toBeGreaterThan(100);
    expect(res.cut_diameter_um).toBeGreaterThan(0.1);
    expect(res.curve.length).toBe(10);
  });
});
