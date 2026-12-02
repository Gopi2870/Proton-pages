import math
from typing import List

from app.models.thermal_runaway import (
    SemenovCurvePoint,
    ThermalRunawayRequest,
    ThermalRunawayResponse,
)


class ThermalRunawayService:
    """Scientific engine for Semenov Thermal Runaway & Reactor Safety."""

    R_J_MOL_K = 8.31446

    @classmethod
    def simulate(cls, req: ThermalRunawayRequest) -> ThermalRunawayResponse:
        tc_k = req.coolant_temp_c + 273.15
        ea_j = req.activation_energy_kj_mol * 1000.0
        dh_j = req.heat_of_reaction_kj_mol * 1000.0

        def q_gen_w(t_k: float) -> float:
            k_t = req.pre_exp_factor_s_inv * math.exp(-ea_j / (cls.R_J_MOL_K * t_k))
            return req.reactor_volume_m3 * dh_j * k_t * req.reactant_conc_mol_m3

        q_tc = q_gen_w(tc_k)
        psi = (q_tc * ea_j) / (req.ua_w_k * cls.R_J_MOL_K * (tc_k ** 2))
        psi_crit = math.exp(-1.0)
        runaway = psi > psi_crit
        dt_ad = (dh_j * req.reactant_conc_mol_m3) / req.fluid_cp_j_m3_k

        curve: List[SemenovCurvePoint] = []
        for offset in range(-10, 45, 5):
            t_c = req.coolant_temp_c + offset
            t_k = t_c + 273.15
            qg = q_gen_w(t_k) / 1000.0
            qr = (req.ua_w_k * (t_c - req.coolant_temp_c)) / 1000.0
            curve.append(
                SemenovCurvePoint(
                    temp_c=round(t_c, 1),
                    heat_gen_kw=round(qg, 2),
                    heat_rem_kw=round(qr, 2),
                )
            )

        return ThermalRunawayResponse(
            semenov_number_psi=round(psi, 4),
            critical_semenov=round(psi_crit, 4),
            runaway_risk=runaway,
            adiabatic_temp_rise_c=round(dt_ad, 2),
            heat_gen_at_tc_kw=round(q_tc / 1000.0, 2),
            curve=curve,
        )
