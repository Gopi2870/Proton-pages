import math
from typing import List

from app.models.flow_meter import (
    FlowMeterCurvePoint,
    FlowMeterRequest,
    FlowMeterResponse,
)


class FlowMeterService:
    """Scientific engine for Orifice & Venturi Differential Pressure Flowmeters."""

    @classmethod
    def simulate(cls, req: FlowMeterRequest) -> FlowMeterResponse:
        d_pipe = req.pipe_diameter_m
        d_throat = min(d_pipe * 0.85, req.throat_diameter_m)
        beta = d_throat / d_pipe
        area_0 = math.pi * (d_throat ** 2) / 4.0

        cd = 0.61 if req.meter_type == "orifice" else 0.98
        perm_loss_pct = (1.0 - (beta ** 1.9)) * 100.0 if req.meter_type == "orifice" else 12.0

        def flow_at_dp(dp: float) -> float:
            return cd * area_0 * math.sqrt((2.0 * dp) / (req.fluid_density_kgm3 * (1.0 - (beta ** 4))))

        q_m3_s = flow_at_dp(req.pressure_drop_pa)
        curve: List[FlowMeterCurvePoint] = []
        for i in range(1, 11):
            dp_i = req.pressure_drop_pa * (0.2 * i)
            curve.append(
                FlowMeterCurvePoint(
                    pressure_drop_kpa=round(dp_i / 1000.0, 2),
                    flow_l_s=round(flow_at_dp(dp_i) * 1000.0, 3),
                )
            )

        return FlowMeterResponse(
            meter_type=req.meter_type,
            beta_ratio=round(beta, 4),
            discharge_coeff_cd=cd,
            volumetric_flow_m3_s=round(q_m3_s, 5),
            volumetric_flow_l_s=round(q_m3_s * 1000.0, 3),
            permanent_loss_pct=round(perm_loss_pct, 2),
            curve=curve,
        )
