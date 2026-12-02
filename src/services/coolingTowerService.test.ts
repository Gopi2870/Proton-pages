import { describe, expect, it } from 'vitest';
import { coolingTowerService, simulateCoolingTowerFallback } from './coolingTowerService';

describe('coolingTowerService', () => {
  it('simulates cooling tower Merkel NTU and evaporation via fallback', async () => {
    const res = await coolingTowerService.simulate({
      water_inlet_temp_c: 42,
      water_outlet_temp_c: 28,
      air_wet_bulb_temp_c: 22,
      water_flow_kg_s: 50,
      liquid_to_gas_ratio: 1.2,
    });

    expect(res.cooling_range_c).toBe(14);
    expect(res.approach_c).toBe(6);
    expect(res.merkel_ntu).toBeGreaterThan(0.5);
    expect(res.curve.length).toBe(11);
  });

  it('requires higher NTU for closer approach temperature', () => {
    const base = {
      water_inlet_temp_c: 42,
      air_wet_bulb_temp_c: 20,
      water_flow_kg_s: 50,
      liquid_to_gas_ratio: 1.2,
    };
    const wide = simulateCoolingTowerFallback({ ...base, water_outlet_temp_c: 30 });
    const tight = simulateCoolingTowerFallback({ ...base, water_outlet_temp_c: 24 });
    expect(tight.merkel_ntu).toBeGreaterThan(wide.merkel_ntu);
  });
});
