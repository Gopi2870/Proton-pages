import { describe, it, expect, vi, beforeEach } from 'vitest';
import { photovoltaicsService } from './photovoltaicsService';
import { apiClient } from './api';

describe('photovoltaicsService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps Shockley-Queisser solar cell PCE and J-V characteristics', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        material: {
          id: 'pv-mapbi3',
          name: 'MAPbI3 Perovskite',
          formula: 'MAPbI3',
          bandgap_ev: 1.55,
          record_pce_pct: 26.1,
          ideality_n: 1.25,
          eqe_avg: 0.93,
          notes: 'Halide perovskite',
        },
        bandgap_used_ev: 1.55,
        temperature_k: 298.15,
        suns: 1.0,
        jsc_ma_cm2: 27.6,
        voc_v: 1.28,
        fill_factor_pct: 86.4,
        pce_pct: 30.5,
        sq_theoretical_limit_pct: 31.8,
        jv_curve: [{ voltage_v: 0.9, current_density_ma_cm2: 27.1, power_mw_cm2: 24.39 }],
        sq_curve: [{ bandgap_ev: 1.4, sq_limit_pct: 33.4 }],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await photovoltaicsService.simulate({
      materialId: 'pv-mapbi3',
      temperatureK: 298.15,
      suns: 1.0,
    });
    expect(res.pcePct).toBe(30.5);
    expect(res.jvCurve[0].powerMwCm2).toBe(24.39);
  });
});
