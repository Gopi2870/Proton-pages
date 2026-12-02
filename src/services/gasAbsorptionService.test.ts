import { describe, expect, it } from 'vitest';
import { gasAbsorptionService, simulateGasAbsorptionFallback } from './gasAbsorptionService';

describe('gasAbsorptionService', () => {
  it('simulates packed-column gas absorption via fallback', async () => {
    const res = await gasAbsorptionService.simulate({
      gas_flow_mol_s: 25,
      liquid_flow_mol_s: 40,
      henry_slope_m: 1.1,
      inlet_gas_mole_frac: 0.05,
      target_removal_pct: 95,
      htu_og_m: 0.65,
    });

    expect(res.absorption_factor_a).toBeGreaterThan(1);
    expect(res.ntu_og).toBeGreaterThan(2);
    expect(res.packing_height_m).toBeGreaterThan(1);
    expect(res.profile.length).toBe(11);
  });

  it('requires taller packing for higher solute removal', () => {
    const base = {
      gas_flow_mol_s: 25,
      liquid_flow_mol_s: 40,
      henry_slope_m: 1.1,
      inlet_gas_mole_frac: 0.05,
      htu_og_m: 0.65,
    };
    const r90 = simulateGasAbsorptionFallback({ ...base, target_removal_pct: 90 });
    const r99 = simulateGasAbsorptionFallback({ ...base, target_removal_pct: 99 });
    expect(r99.packing_height_m).toBeGreaterThan(r90.packing_height_m);
  });
});
