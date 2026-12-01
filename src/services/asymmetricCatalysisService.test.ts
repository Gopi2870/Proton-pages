import { describe, it, expect, vi, beforeEach } from 'vitest';
import { asymmetricCatalysisService } from './asymmetricCatalysisService';
import { apiClient } from './api';

describe('asymmetricCatalysisService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps Eyring enantioselectivity, Kagan NLE curve, and HPLC trace', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        catalyst: {
          id: 'cat-sharpless-det',
          name: 'Sharpless (+)-DET Epoxidation',
          reaction_type: 'Allylic Alcohol Epoxidation',
          catalyst_system: 'Ti(OiPr)4 / (+)-DET',
          substrate: 'Cinnamyl Alcohol',
          major_product: '(2S,3S)-3-Phenylglycidol',
          delta_delta_g_kj_mol: 10.6,
          default_temp_k: 253.15,
          nle_behavior: 'positive_nle',
          kagan_g_factor: 2.4,
          chiral_column: 'Chiralpak AS-H',
          t_major_min: 11.2,
          t_minor_min: 13.6,
        },
        temperature_k: 253.15,
        delta_delta_g_used_kj_mol: 10.6,
        enantiomeric_ratio_max: 154.2,
        enantiomeric_excess_pct: 91.2,
        major_enantiomer_pct: 95.6,
        minor_enantiomer_pct: 4.4,
        hplc_resolution_rs: 2.5,
        hplc_chromatogram: [{ time_min: 11.2, uv_signal_mau: 172.1 }],
        nle_curve: [{ catalyst_ee_pct: 40, product_ee_pct: 68.4, linear_reference_pct: 39.5 }],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await asymmetricCatalysisService.analyze({
      catalystId: 'cat-sharpless-det',
      temperatureK: 253.15,
      catalystEePct: 40,
    });
    expect(res.enantiomericExcessPct).toBe(91.2);
    expect(res.nleCurve[0].productEePct).toBeGreaterThan(res.nleCurve[0].linearReferencePct);
    expect(res.hplcChromatogram[0].uvSignalMau).toBe(172.1);
  });
});
