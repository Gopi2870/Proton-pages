import { describe, it, expect, vi, beforeEach } from 'vitest';
import { electrolyteService } from './electrolyteService';
import { apiClient } from './api';

describe('electrolyteService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('analyzes electrolyte ionic strength and individual activities', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        temperature_k: 298.15,
        dielectric_constant_water: 78.3,
        debye_huckel_a: 0.5092,
        debye_huckel_b: 0.3286,
        ionic_strength_m: 0.08,
        model_used: 'extended_dh',
        ions: [
          { ion_id: 'ion-mg2', symbol: 'Mg2+', charge_z: 2, concentration_m: 0.02, gamma: 0.43, activity_m: 0.0086 },
          { ion_id: 'ion-so4', symbol: 'SO4^2-', charge_z: -2, concentration_m: 0.02, gamma: 0.39, activity_m: 0.0078 },
        ],
        mean_ionic_gamma_primary: 0.4095,
        specific_conductivity_ms_cm: 3.12,
        molar_conductivity_curve: [{ c_mol_l: 0.01, sqrt_c: 0.1, lambda_m: 235.1 }],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const result = await electrolyteService.analyzeSolution(
      [{ saltId: 'salt-mgso4', molarityM: 0.02 }],
      298.15,
      'extended_dh'
    );
    expect(result.ionicStrengthM).toBe(0.08);
    expect(result.ions[0].symbol).toBe('Mg2+');
    expect(result.meanIonicGammaPrimary).toBe(0.4095);
  });
});
