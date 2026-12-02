export interface UltrafiltrationRequest {
  transmembrane_pressure_kpa: number;
  membrane_resistance_m_inv: number;
  viscosity_pa_s: number;
  mass_transfer_coeff_m_s: number;
  bulk_concentration_g_l: number;
  gel_concentration_g_l: number;
}

export interface UltrafiltrationResponse {
  pressure_controlled_flux_lmh: number;
  gel_limited_flux_lmh: number;
  operating_flux_lmh: number;
  is_gel_polarized: boolean;
  wall_concentration_g_l: number;
  polarization_modulus: number;
  fouling_resistance_m_inv: number;
}
