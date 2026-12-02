import { describe, expect, it } from 'vitest';
import { combustionFlameService } from './combustionFlameService';

describe('combustionFlameService', () => {
  it('simulates methane lean combustion adiabatic flame via fallback', async () => {
    const res = await combustionFlameService.simulate({
      fuel: 'methane',
      equivalence_ratio_phi: 0.9,
      inlet_temp_c: 25,
      heat_loss_pct: 5,
    });

    expect(res.stoich_afr_mass).toBe(17.2);
    expect(res.excess_air_pct).toBeGreaterThan(10);
    expect(res.adiabatic_flame_temp_c).toBeGreaterThan(1500);
    expect(res.curve.length).toBe(8);
  });
});
