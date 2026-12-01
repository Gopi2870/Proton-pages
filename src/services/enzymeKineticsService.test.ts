import { describe, it, expect, vi, beforeEach } from 'vitest';
import { enzymeKineticsService } from './enzymeKineticsService';
import { apiClient } from './api';

describe('enzymeKineticsService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps competitive inhibition apparent Km and saturation curves', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        enzyme: {
          id: 'enz-chymotrypsin',
          name: 'alpha-Chymotrypsin',
          ec_number: 'EC 3.4.21.1',
          reaction: 'Hydrolysis',
          substrate_name: 'Ac-Phe-pNA',
          kcat_per_s: 0.14,
          km_mm: 0.066,
          hill_n: 1.0,
          ksi_mm: null,
          default_enzyme_nm: 250.0,
          default_ki_mm: 0.02,
          notes: 'Serine triad',
        },
        inhibitor_mode: 'competitive',
        vmax_true_um_s: 0.035,
        vmax_apparent_um_s: 0.035,
        km_apparent_mm: 0.132,
        catalytic_efficiency_m_inv_s: 2121.2,
        lineweaver_slope: 3.77,
        lineweaver_y_intercept: 28.57,
        saturation_curve: [{ substrate_mm: 0.5, velocity_um_s: 0.0276, uninhibited_um_s: 0.0309 }],
        progress_curve: [{ time_s: 0, substrate_mm: 0.5, product_mm: 0 }],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await enzymeKineticsService.simulate({
      enzymeId: 'enz-chymotrypsin',
      enzymeConcNm: 250,
      maxSubstrateMm: 0.5,
      inhibitorMode: 'competitive',
      inhibitorConcMm: 0.05,
      kIcMm: 0.05,
      kIuMm: 0.08,
    });
    expect(res.kmApparentMm).toBe(0.132);
    expect(res.vmaxApparentUmS).toBe(res.vmaxTrueUmS);
    expect(res.saturationCurve[0].velocityUmS).toBeLessThan(res.saturationCurve[0].uninhibitedUmS);
  });
});
