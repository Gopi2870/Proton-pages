"""
Heat Exchanger LMTD & epsilon-NTU Design Service.
"""
import math
from services.chemistry.app.models.heat_exchanger import (
    HeatExchangerRequest,
    HeatExchangerResponse,
)


class HeatExchangerService:
    """Computes epsilon-NTU effectiveness, outlet temperatures, duty, and LMTD."""

    def design(self, req: HeatExchangerRequest) -> HeatExchangerResponse:
        if req.t_hot_in_k <= req.t_cold_in_k:
            raise ValueError("t_hot_in_k must exceed t_cold_in_k")

        c_min = min(req.c_hot_w_k, req.c_cold_w_k)
        c_max = max(req.c_hot_w_k, req.c_cold_w_k)
        cr = c_min / c_max
        ntu = (req.u_w_m2k * req.area_m2) / c_min

        if req.flow_arrangement == "counterflow":
            if abs(1.0 - cr) < 1e-6:
                eff = ntu / (1.0 + ntu)
            else:
                exp_term = math.exp(-ntu * (1.0 - cr))
                eff = (1.0 - exp_term) / (1.0 - cr * exp_term)
        else:
            eff = (1.0 - math.exp(-ntu * (1.0 + cr))) / (1.0 + cr)

        q_max = c_min * (req.t_hot_in_k - req.t_cold_in_k)
        q_w = eff * q_max
        t_hot_out = req.t_hot_in_k - q_w / req.c_hot_w_k
        t_cold_out = req.t_cold_in_k + q_w / req.c_cold_w_k

        if req.flow_arrangement == "counterflow":
            dt1 = req.t_hot_in_k - t_cold_out
            dt2 = t_hot_out - req.t_cold_in_k
        else:
            dt1 = req.t_hot_in_k - req.t_cold_in_k
            dt2 = t_hot_out - t_cold_out

        if dt1 <= 0 or dt2 <= 0:
            lmtd = 0.0
        elif abs(dt1 - dt2) < 1e-6:
            lmtd = dt1
        else:
            lmtd = (dt1 - dt2) / math.log(dt1 / dt2)

        return HeatExchangerResponse(
            flow_arrangement=req.flow_arrangement,
            q_duty_kw=round(q_w / 1000.0, 2),
            t_hot_out_k=round(t_hot_out, 2),
            t_cold_out_k=round(t_cold_out, 2),
            lmtd_k=round(lmtd, 2),
            ntu=round(ntu, 3),
            c_ratio=round(cr, 3),
            effectiveness=round(eff, 4),
        )
