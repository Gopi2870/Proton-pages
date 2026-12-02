import { describe, expect, it } from 'vitest';
import {
  liquidExtractionService,
  simulateLiquidExtractionFallback,
} from './liquidExtractionService';

describe('liquidExtractionService', () => {
  it('simulates counter-current Kremser extraction via fallback', async () => {
    const res = await liquidExtractionService.simulate({
      feed_flow_kg_s: 2.0,
      solvent_flow_kg_s: 1.5,
      distribution_coeff_m: 2.2,
      feed_solute_mass_frac: 0.12,
      solvent_inlet_mass_frac: 0.0,
      num_stages: 6,
    });

    expect(res.extraction_factor_e).toBe(1.65);
    expect(res.solute_recovery_pct).toBeGreaterThan(95);
    expect(res.stage_profile.length).toBe(6);
  });

  it('handles unit extraction factor E = 1', () => {
    const res = simulateLiquidExtractionFallback({
      feed_flow_kg_s: 2.0,
      solvent_flow_kg_s: 1.0,
      distribution_coeff_m: 2.0,
      feed_solute_mass_frac: 0.1,
      solvent_inlet_mass_frac: 0.0,
      num_stages: 4,
    });
    expect(res.extraction_factor_e).toBe(1.0);
    expect(res.fraction_unextracted).toBeCloseTo(0.2, 4);
  });
});
