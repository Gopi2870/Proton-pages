import { describe, it, expect, vi, beforeEach } from 'vitest';
import { morseRovibrationalService } from './morseRovibrationalService';
import { apiClient } from './api';

describe('morseRovibrationalService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps anharmonic dissociation constants and rovibrational branches', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        molecule: {
          id: 'mol-dcl-35',
          formula: '2H35Cl',
          name: 'Deuterium Chloride',
          mu_amu: 1.90441,
          re_angstrom: 1.2746,
          omega_e_cm1: 2145.16,
          omega_e_xe_cm1: 27.18,
          be_cm1: 5.4488,
          alpha_e_cm1: 0.1133,
          ir_active: true,
        },
        temperature_k: 298.15,
        v_upper: 1,
        zero_point_energy_cm1: 1065.79,
        fundamental_nu0_cm1: 2090.8,
        overtone_transition_cm1: 2090.8,
        dissociation_de_cm1: 42326.5,
        dissociation_d0_kj_mol: 493.59,
        morse_beta_inv_angstrom: 1.751,
        j_most_populated: 4,
        vibrational_levels: [{ v: 0, energy_cm1: 1065.79, delta_g_next_cm1: 2090.8 }],
        rovibrational_lines: [
          { branch: 'P', label: 'P(1)', j_lower: 1, wavenumber_cm1: 2079.9, relative_intensity: 0.45 },
          { branch: 'R', label: 'R(0)', j_lower: 0, wavenumber_cm1: 2101.4, relative_intensity: 0.25 },
        ],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await morseRovibrationalService.simulate({
      moleculeId: 'mol-dcl-35',
      temperatureK: 298.15,
      vUpper: 1,
      jMax: 12,
    });
    expect(res.fundamentalNu0Cm1).toBe(2090.8);
    expect(res.jMostPopulated).toBe(4);
    expect(res.rovibrationalLines[0].branch).toBe('P');
  });
});
