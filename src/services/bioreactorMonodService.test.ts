import { describe, expect, it } from 'vitest';
import {
  bioreactorMonodService,
  simulateBioreactorMonodFallback,
} from './bioreactorMonodService';

describe('bioreactorMonodService', () => {
  it('simulates chemostat Monod kinetics via fallback', async () => {
    const res = await bioreactorMonodService.simulate({
      mu_max_h_inv: 0.45,
      ks_g_l: 0.15,
      yield_yxs: 0.48,
      feed_substrate_s0_g_l: 20,
      dilution_rate_h_inv: 0.25,
    });

    expect(res.washout).toBe(false);
    expect(res.steady_biomass_g_l).toBeGreaterThan(5);
    expect(res.curve.length).toBe(14);
  });

  it('detects washout when dilution rate exceeds D_critical', () => {
    const res = simulateBioreactorMonodFallback({
      mu_max_h_inv: 0.45,
      ks_g_l: 0.15,
      yield_yxs: 0.48,
      feed_substrate_s0_g_l: 20,
      dilution_rate_h_inv: 0.5,
    });
    expect(res.washout).toBe(true);
    expect(res.steady_biomass_g_l).toBe(0);
  });
});
