from typing import List

from app.models.evaporator_design import (
    EffectPoint,
    EvaporatorRequest,
    EvaporatorResponse,
)


class EvaporatorDesignService:
    """Scientific engine for Multiple-Effect Evaporator & Boiling Point Elevation."""

    LATENT_HEAT_KJ_KG = 2257.0

    @classmethod
    def simulate(cls, req: EvaporatorRequest) -> EvaporatorResponse:
        xf = req.feed_solids_frac
        xp = max(xf + 0.05, req.product_solids_frac)
        f = req.feed_flow_kg_h

        product_flow = f * (xf / xp)
        total_evap = f - product_flow
        n = req.num_effects
        economy = 0.85 * n
        steam_kg_h = total_evap / economy

        # Total temperature driving force minus BPE (~2.5 C per effect)
        dt_total = max(5.0, (req.steam_temp_c - req.condenser_temp_c) - 2.5 * n)
        dt_eff = dt_total / n
        q_watts = (steam_kg_h / 3600.0) * cls.LATENT_HEAT_KJ_KG * 1000.0
        area_m2 = q_watts / (req.overall_u_w_m2_k * dt_eff)

        effects: List[EffectPoint] = []
        evap_each = total_evap / n
        for i in range(1, n + 1):
            t_i = req.steam_temp_c - i * dt_eff
            x_i = (f * xf) / max(1.0, f - i * evap_each)
            effects.append(
                EffectPoint(
                    effect=i,
                    temp_c=round(t_i, 2),
                    solids_frac=round(x_i, 4),
                    evap_kg_h=round(evap_each, 1),
                )
            )

        return EvaporatorResponse(
            total_evaporation_kg_h=round(total_evap, 1),
            product_flow_kg_h=round(product_flow, 1),
            steam_consumption_kg_h=round(steam_kg_h, 1),
            steam_economy=round(economy, 2),
            area_per_effect_m2=round(area_m2, 2),
            effects=effects,
        )
