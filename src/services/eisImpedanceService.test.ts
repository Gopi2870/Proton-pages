import { describe, expect, it } from 'vitest';
import { eisImpedanceService } from './eisImpedanceService';

describe('eisImpedanceService', () => {
  it('simulates Randles-Warburg EIS Nyquist parameters via fallback', async () => {
    const res = await eisImpedanceService.simulate({
      rs_ohm: 12,
      rct_ohm: 150,
      cdl_uf: 25,
      warburg_sigma: 18,
      freq_min_hz: 0.05,
      freq_max_hz: 100000,
    });
    expect(res.semicircle_peak_neg_z_imag_ohm).toBe(75);
    expect(res.characteristic_freq_hz).toBeGreaterThan(0);
  });
});
