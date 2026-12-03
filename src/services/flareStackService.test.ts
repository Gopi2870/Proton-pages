import { describe, it, expect } from 'vitest';
import { simulateFlareStack } from './flareStackService';

describe('flareStackService', () => {
  it('computes API 521 thermal radiation flux and safety status', async () => {
    const res = await simulateFlareStack({
      gas_mass_flow_kg_s: 15,
      gas_lhv_kj_kg: 46000,
      radiant_fraction_f: 0.22,
      transmissivity_tau: 0.9,
      distance_from_flame_m: 60,
    });
    expect(res.heat_release_mw).toBeGreaterThan(0);
    expect(res.heat_flux_kw_m2).toBeGreaterThan(0);
    expect(res.api521_limit_kw_m2).toBe(1.58);
  });
});
