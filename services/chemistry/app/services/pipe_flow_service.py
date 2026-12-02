import math
from typing import List

from app.models.pipe_flow import (
    PipeFlowCurvePoint,
    PipeFlowRequest,
    PipeFlowResponse,
)


class PipeFlowService:
    """Scientific engine for Pipe Flow (Darcy-Weisbach & Haaland Friction Factor)."""

    G = 9.80665

    @staticmethod
    def friction_factor(re: float, rel_rough: float) -> float:
        if re < 2300.0:
            return 64.0 / max(re, 1.0)
        # Haaland explicit approximation to Colebrook-White
        term = ((rel_rough / 3.7) ** 1.11) + (6.9 / re)
        inv_sqrt_f = -1.8 * math.log10(max(1e-12, term))
        return 1.0 / (inv_sqrt_f ** 2)

    @classmethod
    def simulate(cls, req: PipeFlowRequest) -> PipeFlowResponse:
        d = req.pipe_diameter_m
        area = math.pi * (d ** 2) / 4.0
        rel_rough = req.roughness_m / d

        def calc_point(q: float) -> tuple[float, float, float, float, float, float]:
            v = q / area
            re = (req.fluid_density_kgm3 * v * d) / req.fluid_viscosity_pas
            f = cls.friction_factor(re, rel_rough)
            dp = f * (req.pipe_length_m / d) * 0.5 * req.fluid_density_kgm3 * (v ** 2)
            head = dp / (req.fluid_density_kgm3 * cls.G)
            power_kw = (q * dp / req.pump_efficiency) / 1000.0
            return v, re, f, dp, head, power_kw

        v, re, f, dp, head, power_kw = calc_point(req.volumetric_flow_m3_s)
        if re < 2300.0:
            regime = "Laminar (Re < 2300)"
        elif re < 4000.0:
            regime = "Transitional (2300 <= Re < 4000)"
        else:
            regime = "Turbulent (Re >= 4000)"

        curve: List[PipeFlowCurvePoint] = []
        for i in range(1, 11):
            q_i = req.volumetric_flow_m3_s * (0.2 * i)
            _, _, _, _, h_i, p_i = calc_point(q_i)
            curve.append(
                PipeFlowCurvePoint(
                    flow_m3_s=round(q_i, 5),
                    head_loss_m=round(h_i, 3),
                    pump_power_kw=round(p_i, 3),
                )
            )

        return PipeFlowResponse(
            velocity_ms=round(v, 3),
            reynolds_number=round(re, 1),
            flow_regime=regime,
            friction_factor_f=round(f, 5),
            pressure_drop_pa=round(dp, 1),
            head_loss_m=round(head, 3),
            pump_power_kw=round(power_kw, 3),
            curve=curve,
        )
