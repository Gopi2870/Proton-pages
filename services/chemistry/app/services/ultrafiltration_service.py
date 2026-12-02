import math
from services.chemistry.app.models.ultrafiltration import UltrafiltrationRequest, UltrafiltrationResponse


class UltrafiltrationService:
    @staticmethod
    def simulate(req: UltrafiltrationRequest) -> UltrafiltrationResponse:
        # Darcy's law pressure-controlled flux: J_p = TMP / (mu * R_m) [m/s] -> * 3.6e6 for LMH
        tmp_pa = req.transmembrane_pressure_kpa * 1000.0
        j_p_m_s = tmp_pa / (req.viscosity_pa_s * req.membrane_resistance_m_inv)
        j_p_lmh = j_p_m_s * 3.6e6

        # Film theory gel-layer limited flux: J_gel = k * ln(C_g / C_b)
        ratio = max(1.0001, req.gel_concentration_g_l / req.bulk_concentration_g_l)
        j_gel_m_s = req.mass_transfer_coeff_m_s * math.log(ratio)
        j_gel_lmh = j_gel_m_s * 3.6e6

        is_gel = j_p_lmh >= j_gel_lmh
        j_op_m_s = min(j_p_m_s, j_gel_m_s)
        j_op_lmh = j_op_m_s * 3.6e6

        # Wall concentration C_w = C_b * exp(J_op / k)
        modulus = math.exp(j_op_m_s / req.mass_transfer_coeff_m_s)
        c_wall = min(req.gel_concentration_g_l, req.bulk_concentration_g_l * modulus)

        # Apparent fouling/gel resistance R_g = (TMP / (mu * J_op)) - R_m
        r_total = tmp_pa / (req.viscosity_pa_s * max(j_op_m_s, 1e-12))
        r_gel = max(0.0, r_total - req.membrane_resistance_m_inv)

        return UltrafiltrationResponse(
            pressure_controlled_flux_lmh=round(j_p_lmh, 2),
            gel_limited_flux_lmh=round(j_gel_lmh, 2),
            operating_flux_lmh=round(j_op_lmh, 2),
            is_gel_polarized=is_gel,
            wall_concentration_g_l=round(c_wall, 2),
            polarization_modulus=round(modulus, 3),
            fouling_resistance_m_inv=round(r_gel, 2),
        )
