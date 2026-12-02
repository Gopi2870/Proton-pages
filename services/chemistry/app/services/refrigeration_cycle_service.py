from typing import List

from app.models.refrigeration_cycle import (
    RefrigerationCurvePoint,
    RefrigerationCycleRequest,
    RefrigerationCycleResponse,
)


class RefrigerationCycleService:
    """Scientific engine for Vapor-Compression Refrigeration & COP."""

    KW_PER_TON = 3.51685

    @classmethod
    def simulate(cls, req: RefrigerationCycleRequest) -> RefrigerationCycleResponse:
        t_evap_k = req.evaporator_temp_c + 273.15
        t_cond_c = max(req.evaporator_temp_c + 5.0, req.condenser_temp_c)

        def calc_at_cond(tc: float) -> tuple[float, float, float]:
            t_c_k = tc + 273.15
            cop_carnot = t_evap_k / max(1.0, t_c_k - t_evap_k)
            cop_act = cop_carnot * req.compressor_efficiency
            w_kw = req.cooling_load_kw / max(0.05, cop_act)
            return cop_carnot, cop_act, w_kw

        cop_carnot, cop_act, w_kw = calc_at_cond(t_cond_c)
        q_cond = req.cooling_load_kw + w_kw
        tons = req.cooling_load_kw / cls.KW_PER_TON

        curve: List[RefrigerationCurvePoint] = []
        for offset in range(-15, 21, 5):
            tc = max(req.evaporator_temp_c + 5.0, t_cond_c + offset)
            cc, ca, wk = calc_at_cond(tc)
            curve.append(
                RefrigerationCurvePoint(
                    condenser_temp_c=round(tc, 1),
                    cop_carnot=round(cc, 2),
                    cop_actual=round(ca, 2),
                    compressor_power_kw=round(wk, 2),
                )
            )

        return RefrigerationCycleResponse(
            cop_carnot=round(cop_carnot, 3),
            cop_actual=round(cop_act, 3),
            compressor_power_kw=round(w_kw, 2),
            condenser_heat_kw=round(q_cond, 2),
            tons_refrigeration=round(tons, 2),
            curve=curve,
        )
