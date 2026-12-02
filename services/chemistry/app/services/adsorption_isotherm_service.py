"""
Adsorption Isotherms (Langmuir, Freundlich & BET Surface Area) Service.
"""
from typing import List
from services.chemistry.app.models.adsorption_isotherm import (
    AdsorptionPoint,
    AdsorptionRequest,
    AdsorptionResponse,
)


class AdsorptionIsothermService:
    """Computes Langmuir, Freundlich, and BET adsorption isotherms and N2 BET surface area."""

    def simulate(self, req: AdsorptionRequest) -> AdsorptionResponse:
        points: List[AdsorptionPoint] = []
        n_pts = 15

        if req.model == "bet":
            # Relative pressure p/p0 from 0.05 to 0.35 (classic BET window)
            for i in range(n_pts):
                x = 0.05 + 0.30 * (i / (n_pts - 1))
                v = (req.v_mono_cm3_g * req.c_bet * x) / ((1.0 - x) * (1.0 + (req.c_bet - 1.0) * x))
                points.append(AdsorptionPoint(pressure_or_rel_p=round(x, 3), uptake=round(v, 2)))
        elif req.model == "freundlich":
            for i in range(n_pts):
                p = req.max_pressure_bar * ((i + 1) / n_pts)
                q = req.k_f * (p ** (1.0 / req.n_freundlich))
                points.append(AdsorptionPoint(pressure_or_rel_p=round(p, 3), uptake=round(q, 2)))
        else:
            for i in range(n_pts):
                p = req.max_pressure_bar * ((i + 1) / n_pts)
                q = (req.q_max_mg_g * req.k_l_bar_inv * p) / (1.0 + req.k_l_bar_inv * p)
                points.append(AdsorptionPoint(pressure_or_rel_p=round(p, 3), uptake=round(q, 2)))

        # N2 at 77 K: 1 cm3 STP/g corresponds to ~4.355 m2/g (sigma_N2 = 0.162 nm2)
        bet_area = req.v_mono_cm3_g * 4.355
        half_sat = 1.0 / req.k_l_bar_inv

        return AdsorptionResponse(
            model=req.model,
            bet_surface_area_m2_g=round(bet_area, 1),
            half_saturation_pressure_bar=round(half_sat, 3),
            points=points,
        )
