import math
from typing import List

from app.models.sedimentation import (
    FluxCurvePoint,
    SedimentationRequest,
    SedimentationResponse,
)


class SedimentationService:
    """Scientific engine for Gravity Sedimentation & Thickener Design."""

    @classmethod
    def simulate(cls, req: SedimentationRequest) -> SedimentationResponse:
        c0 = req.feed_conc_kg_m3
        cu = max(c0 + 10.0, req.underflow_conc_kg_m3)
        q0 = req.feed_flow_m3_h
        solids_rate_kg_h = q0 * c0

        # Hindered settling velocity v(C) = v_0 * (1 - C / rho_s)^n
        def v_settle(c: float) -> float:
            phi = min(0.65, c / req.solid_density_kg_m3)
            return req.stokes_velocity_m_h * ((1.0 - phi) ** req.richardson_zaki_n)

        # Coe-Clevenger area A = max_C [ Q0 * C0 * (1/C - 1/Cu) / v(C) ]
        max_area = 0.0
        limiting_flux = 1e9
        curve: List[FluxCurvePoint] = []
        steps = 12
        for i in range(1, steps + 1):
            c_i = c0 + (cu - c0) * (i / (steps + 1))
            v_i = v_settle(c_i)
            flux_i = c_i * v_i
            area_i = solids_rate_kg_h * ((1.0 / c_i) - (1.0 / cu)) / max(v_i, 1e-6)
            if area_i > max_area:
                max_area = area_i
                limiting_flux = flux_i
            curve.append(
                FluxCurvePoint(
                    conc_kg_m3=round(c_i, 2),
                    settling_vel_m_h=round(v_i, 3),
                    solid_flux_kg_m2_h=round(flux_i, 2),
                )
            )

        diam = math.sqrt((4.0 * max_area) / math.pi)
        q_under = solids_rate_kg_h / cu
        q_over = max(0.0, q0 - q_under)

        return SedimentationResponse(
            required_thickener_area_m2=round(max_area, 2),
            thickener_diameter_m=round(diam, 2),
            limiting_flux_kg_m2_h=round(limiting_flux, 2),
            overflow_rate_m3_h=round(q_over, 2),
            underflow_rate_m3_h=round(q_under, 2),
            curve=curve,
        )
