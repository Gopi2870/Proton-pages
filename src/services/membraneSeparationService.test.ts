import { describe, expect, it } from 'vitest';
import {
  membraneSeparationService,
  simulateMembraneSeparationFallback,
} from './membraneSeparationService';

describe('membraneSeparationService', () => {
  it('simulates gas permeation enrichment via fallback', async () => {
    const res = await membraneSeparationService.simulate({
      mode: 'gas_permeation',
      feed_pressure_bar: 15,
      permeate_pressure_bar: 1,
      feed_mole_fraction_a: 0.21,
      permeance_a_gpu: 120,
      permeance_b_gpu: 20,
      stage_cut_theta: 0.35,
      feed_flow_mol_s: 5,
      ro_feed_conc_kg_m3: 35,
      ro_temp_c: 25,
      ro_applied_pressure_bar: 55,
      ro_water_permeability_lmh_bar: 1.8,
      ro_salt_permeability_lmh: 0.45,
    });

    expect(res.selectivity_alpha).toBe(6);
    expect(res.permeate_purity_a).toBeGreaterThan(0.21);
    expect(res.retentate_purity_a).toBeLessThan(0.21);
    expect(res.curve.length).toBe(9);
  });

  it('computes reverse osmosis osmotic pressure and salt rejection', () => {
    const res = simulateMembraneSeparationFallback({
      mode: 'reverse_osmosis',
      feed_pressure_bar: 15,
      permeate_pressure_bar: 1,
      feed_mole_fraction_a: 0.21,
      permeance_a_gpu: 120,
      permeance_b_gpu: 20,
      stage_cut_theta: 0.35,
      feed_flow_mol_s: 5,
      ro_feed_conc_kg_m3: 35,
      ro_temp_c: 25,
      ro_applied_pressure_bar: 55,
      ro_water_permeability_lmh_bar: 1.8,
      ro_salt_permeability_lmh: 0.45,
    });
    expect(res.osmotic_pressure_bar).toBeGreaterThan(25);
    expect(res.water_flux_lmh).toBeGreaterThan(0);
    expect(res.salt_rejection_pct).toBeGreaterThan(95);
  });
});
