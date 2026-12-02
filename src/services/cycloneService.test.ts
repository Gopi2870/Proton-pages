import { describe, it, expect } from 'vitest';
import { simulateCyclone } from './cycloneService';

describe('cycloneService', () => {
  it('computes Lapple cut size and collection efficiency', async () => {
    const res = await simulateCyclone({
      inlet_velocity_m_s: 18,
      inlet_width_m: 0.15,
      effective_turns: 5,
      particle_density_kg_m3: 2500,
      gas_density_kg_m3: 1.2,
      gas_viscosity_pa_s: 1.8e-5,
      particle_diameter_um: 8,
    });
    expect(res.cut_size_d50_um).toBeGreaterThan(0);
    expect(res.collection_efficiency).toBeGreaterThan(0);
    expect(res.pressure_drop_pa).toBeGreaterThan(0);
  });
});
