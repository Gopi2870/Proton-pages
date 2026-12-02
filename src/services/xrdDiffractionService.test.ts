import { describe, expect, it } from 'vitest';
import { xrdDiffractionService } from './xrdDiffractionService';

describe('xrdDiffractionService', () => {
  it('simulates Bragg XRD peaks and Scherrer broadening via fallback', async () => {
    const crystals = await xrdDiffractionService.listCrystals();
    expect(crystals.length).toBeGreaterThanOrEqual(2);

    const res = await xrdDiffractionService.simulate({
      crystal_id: 'si-diamond',
      wavelength_angstrom: 1.5406,
      crystallite_size_nm: 45,
    });
    expect(res.peaks.length).toBeGreaterThanOrEqual(1);
    expect(res.peaks[0].two_theta_deg).toBeGreaterThan(28);
  });
});
