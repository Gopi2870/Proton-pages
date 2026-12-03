import { describe, it, expect } from 'vitest';
import { simulateScrubber } from './scrubberService';

describe('scrubberService', () => {
  it('computes Venturi scrubber pressure drop and collection efficiency', async () => {
    const res = await simulateScrubber({
      throat_velocity_m_s: 65,
      liquid_to_gas_ratio_l_m3: 1.2,
      particle_diameter_um: 1.5,
      particle_density_kg_m3: 2200,
      gas_viscosity_pa_s: 1.8e-5,
    });
    expect(res.pressure_drop_kpa).toBeGreaterThan(0);
    expect(res.collection_efficiency).toBeGreaterThan(0.5);
  });
});
