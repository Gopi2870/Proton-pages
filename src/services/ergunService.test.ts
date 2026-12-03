import { describe, it, expect } from 'vitest';
import { simulateErgun } from './ergunService';

describe('ergunService', () => {
  it('computes packed-bed pressure drop and particle Reynolds number', async () => {
    const res = await simulateErgun({
      bed_length_m: 2.5,
      particle_diameter_mm: 4.0,
      void_fraction: 0.4,
      superficial_velocity_m_s: 0.35,
      fluid_density_kg_m3: 1.2,
      fluid_viscosity_pa_s: 1.8e-5,
    });
    expect(res.pressure_drop_pa).toBeGreaterThan(0);
    expect(res.particle_reynolds).toBeGreaterThan(0);
  });
});
