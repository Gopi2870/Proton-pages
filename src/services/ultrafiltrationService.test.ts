import { describe, it, expect } from 'vitest';
import { simulateUltrafiltration } from './ultrafiltrationService';

describe('ultrafiltrationService', () => {
  it('computes operating flux and gel polarization state', async () => {
    const res = await simulateUltrafiltration({
      transmembrane_pressure_kpa: 150,
      membrane_resistance_m_inv: 1.2e12,
      viscosity_pa_s: 0.001,
      mass_transfer_coeff_m_s: 2.5e-5,
      bulk_concentration_g_l: 15,
      gel_concentration_g_l: 220,
    });
    expect(res.operating_flux_lmh).toBeGreaterThan(0);
    expect(res.polarization_modulus).toBeGreaterThanOrEqual(1);
    expect(res.wall_concentration_g_l).toBeLessThanOrEqual(220);
  });
});
