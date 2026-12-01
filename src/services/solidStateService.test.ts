import { describe, it, expect, vi, beforeEach } from 'vitest';
import { solidStateService } from './solidStateService';
import { apiClient } from './api';

describe('solidStateService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps semiconductor material specs and simulated band dispersion accurately', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        material: {
          id: 'gan',
          name: 'Gallium Nitride',
          formula: 'GaN',
          crystal_structure: 'Wurtzite',
          gap_nature: 'Direct Band Gap',
          eg_0k_ev: 3.51,
          application_notes: 'Blue LEDs',
        },
        temperature_k: 300,
        bandgap_at_t_ev: 3.437,
        optical_cutoff_wavelength_nm: 360.7,
        predicted_optical_appearance: 'Colorless / UV-Absorbing',
        nc_cm3: 2.2e18,
        nv_cm3: 4.1e19,
        intrinsic_carrier_ni_cm3: 1.2e-10,
        electron_concentration_n_cm3: 1e17,
        hole_concentration_p_cm3: 1.4e-37,
        fermi_level_rel_vbm_ev: 3.35,
        intrinsic_fermi_rel_vbm_ev: 1.76,
        conductivity_regime: 'Extrinsic n-Type Exhaustion Regime',
        dispersion_curve: [{ k_normalized: 0, valence_band_ev: 0, conduction_band_ev: 3.437, fermi_level_ev: 3.35 }],
        simulation_note: 'Simulated.',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await solidStateService.simulateBands({
      materialId: 'gan',
      temperatureK: 300,
      dopingType: 'n_type',
      dopantConcentrationCm3: 1e17,
    });
    expect(res.material.formula).toBe('GaN');
    expect(res.bandgapAtTEv).toBe(3.437);
    expect(res.dispersionCurve[0].conductionBandEv).toBe(3.437);
  });
});
