import math
from typing import List

from app.models.ion_exchange import (
    BreakthroughPoint,
    IonExchangeRequest,
    IonExchangeResponse,
)


class IonExchangeService:
    """Scientific engine for Ion-Exchange Column (Thomas Breakthrough Model)."""

    @classmethod
    def simulate(cls, req: IonExchangeRequest) -> IonExchangeResponse:
        total_eq = req.resin_capacity_eq_l * req.bed_volume_l
        eq_rate = req.flow_rate_l_min * req.inlet_hardness_eq_l
        t_stoich = total_eq / eq_rate
        k_th = req.thomas_k_l_eq_min * req.inlet_hardness_eq_l

        # 5% breakthrough: C/C0 = 0.05 => ln(19) = 2.944
        t_5pct = max(0.0, t_stoich - (2.944 / max(k_th, 1e-6)))
        bv_treated = (t_5pct * req.flow_rate_l_min) / req.bed_volume_l

        curve: List[BreakthroughPoint] = []
        for i in range(13):
            t_i = (t_stoich * 1.4 * i) / 12.0
            exponent = max(-30.0, min(30.0, k_th * (t_stoich - t_i)))
            c_c0 = 1.0 / (1.0 + math.exp(exponent))
            curve.append(BreakthroughPoint(time_min=round(t_i, 1), c_over_c0=round(c_c0, 4)))

        return IonExchangeResponse(
            stoichiometric_time_min=round(t_stoich, 1),
            breakthrough_time_5pct_min=round(t_5pct, 1),
            bed_volumes_treated=round(bv_treated, 1),
            curve=curve,
        )
