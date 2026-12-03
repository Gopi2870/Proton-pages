import { describe, it, expect } from 'vitest';
import { simulateOrificeMeter } from './orificeMeterService';

describe('orificeMeterService', () => {
  it('computes orifice volumetric flow and permanent head loss', async () => {
    const res = await simulateOrificeMeter({
      pipe_diameter_mm: 100,
      orifice_diameter_mm: 50,
      differential_pressure_kpa: 25,
      fluid_density_kg_m3: 1000,
      discharge_coeff: 0.61,
    });
    expect(res.beta_ratio).toBe(0.5);
    expect(res.volumetric_flow_m3_h).toBeGreaterThan(0);
    expect(res.permanent_head_loss_kpa).toBeGreaterThan(0);
  });
});
