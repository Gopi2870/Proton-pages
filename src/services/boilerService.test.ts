import { describe, it, expect } from 'vitest';
import { simulateBoiler } from './boilerService';

describe('boilerService', () => {
  it('computes ASME boiler thermal efficiency and evaporation ratio', async () => {
    const res = await simulateBoiler({
      steam_flow_tph: 25,
      steam_enthalpy_kj_kg: 2790,
      feedwater_enthalpy_kj_kg: 419,
      fuel_flow_kg_h: 1950,
      fuel_hhv_kj_kg: 42000,
    });
    expect(res.thermal_efficiency_pct).toBeGreaterThan(50);
    expect(res.evaporation_ratio).toBeGreaterThan(5);
  });
});
