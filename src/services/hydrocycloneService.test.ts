import { describe, it, expect } from 'vitest';
import { simulateHydrocyclone } from './hydrocycloneService';

describe('hydrocycloneService', () => {
  it('computes Plitt cut size and underflow partition efficiency', async () => {
    const res = await simulateHydrocyclone({
      cyclone_diameter_m: 0.25,
      inlet_pressure_kpa: 140,
      feed_solids_vol_pct: 12,
      particle_density_kg_m3: 2650,
      liquid_density_kg_m3: 1000,
      particle_diameter_um: 35,
    });
    expect(res.cut_size_d50c_um).toBeGreaterThan(0);
    expect(res.underflow_partition_efficiency).toBeGreaterThan(0);
    expect(res.volumetric_throughput_m3_h).toBeGreaterThan(0);
  });
});
