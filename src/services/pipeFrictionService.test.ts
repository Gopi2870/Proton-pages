import { describe, it, expect } from 'vitest';
import { simulatePipeFriction } from './pipeFrictionService';

describe('pipeFrictionService', () => {
  it('computes Reynolds number, Darcy friction factor, and pressure drop', async () => {
    const res = await simulatePipeFriction({
      pipe_diameter_mm: 100,
      pipe_length_m: 100,
      roughness_mm: 0.045,
      velocity_m_s: 2.0,
      fluid_density_kg_m3: 1000,
      fluid_viscosity_pa_s: 0.001,
    });
    expect(res.reynolds_number).toBeGreaterThan(4000);
    expect(res.darcy_friction_factor).toBeGreaterThan(0.01);
    expect(res.pressure_drop_kpa).toBeGreaterThan(0);
  });
});
