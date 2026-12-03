import { describe, it, expect } from 'vitest';
import { simulateCoolingTower } from './coolingTowerService';

describe('coolingTowerService', () => {
  it('computes Merkel NTU, range, and approach', async () => {
    const res = await simulateCoolingTower({
      water_inlet_temp_c: 42,
      water_outlet_temp_c: 30,
      air_wet_bulb_temp_c: 24,
      liquid_to_gas_ratio: 1.2,
    });
    expect(res.cooling_range_c).toBe(12);
    expect(res.approach_c).toBe(6);
    expect(res.merkel_ntu).toBeGreaterThan(0);
  });
});
