import { describe, it, expect, vi, beforeEach } from 'vitest';
import { reactorDesignService } from './reactorDesignService';
import { apiClient } from './api';

describe('reactorDesignService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('sizes CSTR vs PFR and maps Levenspiel curve', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        preset_id: 'rx-eo-hydrolysis',
        reaction_name: 'Ethylene Oxide Hydration',
        equation: 'C2H4O + H2O -> EG',
        reaction_order: 1.0,
        k_rate_constant: 0.0054,
        fa0_mol_s: 0.64,
        cstr_single_volume_l: 296.3,
        pfr_volume_l: 119.2,
        cstr_to_pfr_volume_ratio: 2.486,
        cstr_series_total_volume_l: 158.7,
        cstr_space_time_s: 740.75,
        pfr_space_time_s: 298.0,
        damkohler_pfr: 1.609,
        adiabatic_outlet_temp_k: 493.2,
        levenspiel_curve: [{ conversion_x: 0.8, rate_mol_l_s: 0.0017, fa0_over_rate_l: 376.4 }],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await reactorDesignService.sizeReactors({
      presetId: 'rx-eo-hydrolysis',
      temperatureK: 343.15,
      ca0MolL: 1.6,
      volumetricFlowLS: 0.4,
      targetConversion: 0.8,
      cstrTanksInSeries: 3,
    });
    expect(res.pfrVolumeL).toBe(119.2);
    expect(res.cstrToPfrVolumeRatio).toBe(2.486);
    expect(res.levenspielCurve[0].fa0OverRateL).toBe(376.4);
  });
});
