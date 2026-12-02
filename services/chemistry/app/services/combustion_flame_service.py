from typing import List

from app.models.combustion_flame import (
    CombustionFlameRequest,
    CombustionFlameResponse,
    FlameCurvePoint,
)


class CombustionFlameService:
    """Scientific engine for Adiabatic Flame Temperature & Combustion Stoichiometry."""

    # (stoich_afr_mass, max_tad_c_at_phi_1, c_atoms, h_atoms)
    FUELS = {
        "methane": (17.2, 1950.0, 1, 4),
        "ethane": (16.1, 1980.0, 2, 6),
        "propane": (15.7, 1990.0, 3, 8),
        "hydrogen": (34.3, 2120.0, 0, 2),
    }

    @classmethod
    def simulate(cls, req: CombustionFlameRequest) -> CombustionFlameResponse:
        afr_s, t_max, c_n, h_n = cls.FUELS[req.fuel]
        phi = req.equivalence_ratio_phi
        afr_act = afr_s / phi
        excess_air = max(0.0, ((1.0 / phi) - 1.0) * 100.0)

        def flame_temp(p: float) -> float:
            # Peak near phi = 1.05, drops on lean and rich sides
            penalty = 1.0 - 0.35 * ((p - 1.03) ** 2)
            t_ad = (t_max * max(0.4, penalty) + (req.inlet_temp_c - 25.0) * 0.7) * (
                1.0 - req.heat_loss_pct / 100.0
            )
            return t_ad

        t_ad = flame_temp(phi)

        # Stoichiometric O2 moles per mole fuel: c_n + h_n / 4
        o2_stoich = c_n + (h_n / 4.0)
        o2_in = o2_stoich / phi
        n2_in = o2_in * 3.76
        co2_out = float(c_n) * min(1.0, 1.0 / phi)
        h2o_out = (h_n / 2.0) * min(1.0, 1.0 / phi)
        o2_out = max(0.0, o2_in - o2_stoich)
        total_moles = max(1e-6, co2_out + h2o_out + o2_out + n2_in)

        curve: List[FlameCurvePoint] = [
            FlameCurvePoint(
                equivalence_ratio=round(p_i, 2),
                flame_temp_c=round(flame_temp(p_i), 1),
            )
            for p_i in [0.5, 0.7, 0.85, 1.0, 1.05, 1.2, 1.4, 1.6]
        ]

        return CombustionFlameResponse(
            fuel=req.fuel,
            stoich_afr_mass=afr_s,
            actual_afr_mass=round(afr_act, 2),
            excess_air_pct=round(excess_air, 1),
            adiabatic_flame_temp_c=round(t_ad, 1),
            flue_co2_pct=round((co2_out / total_moles) * 100.0, 2),
            flue_h2o_pct=round((h2o_out / total_moles) * 100.0, 2),
            flue_o2_pct=round((o2_out / total_moles) * 100.0, 2),
            curve=curve,
        )
