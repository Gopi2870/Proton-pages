import math
from services.chemistry.app.models.orifice_meter import (
    OrificeMeterRequest,
    OrificeMeterResponse,
)


class OrificeMeterService:
    @staticmethod
    def simulate(req: OrificeMeterRequest) -> OrificeMeterResponse:
        d_orifice_m = min(req.orifice_diameter_mm, req.pipe_diameter_mm * 0.9) / 1000.0
        d_pipe_m = req.pipe_diameter_mm / 1000.0
        beta = d_orifice_m / d_pipe_m
        area_orifice = math.pi * (d_orifice_m ** 2) / 4.0

        dp_pa = req.differential_pressure_kpa * 1000.0
        # Orifice equation: Q = C_d * A_0 * sqrt(2 * dP / (rho * (1 - beta^4)))
        q_m3_s = req.discharge_coeff * area_orifice * math.sqrt(
            (2.0 * dp_pa) / (req.fluid_density_kg_m3 * (1.0 - (beta ** 4)))
        )
        q_m3_h = q_m3_s * 3600.0
        m_dot = q_m3_s * req.fluid_density_kg_m3
        v_orifice = q_m3_s / area_orifice
        # Permanent pressure loss fraction ~ (1 - beta^1.9) for sharp-edged orifice
        loss_kpa = req.differential_pressure_kpa * (1.0 - (beta ** 1.9))

        return OrificeMeterResponse(
            beta_ratio=round(beta, 3),
            volumetric_flow_m3_h=round(q_m3_h, 2),
            mass_flow_kg_s=round(m_dot, 3),
            orifice_velocity_m_s=round(v_orifice, 2),
            permanent_head_loss_kpa=round(loss_kpa, 2),
        )
