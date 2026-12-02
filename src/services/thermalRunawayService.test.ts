import { describe, expect, it } from 'vitest';
import { simulateThermalRunawayFallback, thermalRunawayService } from './thermalRunawayService';

describe('thermalRunawayService', () => {
  it('evaluates Semenov thermal runaway criterion via fallback', async () => {
    const base = {
      activation_energy_kj_mol: 85,
      heat_of_reaction_kj_mol: 120,
      pre_exp_factor_s_inv: 1e9,
      reactant_conc_mol_m3: 2000,
      reactor_volume_m3: 2,
      ua_w_k: 1800,
      fluid_cp_j_m3_k: 3.5e6,
    };
    const safe = await thermalRunawayService.simulate({ ...base, coolant_temp_c: 60 });
    const unsafe = simulateThermalRunawayFallback({ ...base, coolant_temp_c: 140 });

    expect(unsafe.semenov_number_psi).toBeGreaterThan(safe.semenov_number_psi);
    expect(unsafe.runaway_risk).toBe(true);
    expect(safe.curve.length).toBe(11);
  });
});
