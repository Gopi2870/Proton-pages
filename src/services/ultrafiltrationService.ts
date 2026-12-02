import type { UltrafiltrationRequest, UltrafiltrationResponse } from '../types/ultrafiltration';

export async function simulateUltrafiltration(
  req: UltrafiltrationRequest
): Promise<UltrafiltrationResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/ultrafiltration/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as UltrafiltrationResponse;
    }
  } catch {
    // Fallback to deterministic local model
  }

  const tmpPa = req.transmembrane_pressure_kpa * 1000;
  const jpMs = tmpPa / (req.viscosity_pa_s * req.membrane_resistance_m_inv);
  const jpLmh = jpMs * 3.6e6;

  const ratio = Math.max(1.0001, req.gel_concentration_g_l / req.bulk_concentration_g_l);
  const jGelMs = req.mass_transfer_coeff_m_s * Math.log(ratio);
  const jGelLmh = jGelMs * 3.6e6;

  const isGel = jpLmh >= jGelLmh;
  const jOpMs = Math.min(jpMs, jGelMs);
  const jOpLmh = jOpMs * 3.6e6;

  const modulus = Math.exp(jOpMs / req.mass_transfer_coeff_m_s);
  const cWall = Math.min(req.gel_concentration_g_l, req.bulk_concentration_g_l * modulus);
  const rTotal = tmpPa / (req.viscosity_pa_s * Math.max(jOpMs, 1e-12));
  const rGel = Math.max(0, rTotal - req.membrane_resistance_m_inv);

  return {
    pressure_controlled_flux_lmh: Number(jpLmh.toFixed(2)),
    gel_limited_flux_lmh: Number(jGelLmh.toFixed(2)),
    operating_flux_lmh: Number(jOpLmh.toFixed(2)),
    is_gel_polarized: isGel,
    wall_concentration_g_l: Number(cWall.toFixed(2)),
    polarization_modulus: Number(modulus.toFixed(3)),
    fouling_resistance_m_inv: Number(rGel.toFixed(2)),
  };
}
