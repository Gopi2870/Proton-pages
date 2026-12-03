from services.chemistry.app.models.centrifugal_pump import (
    CentrifugalPumpRequest,
    CentrifugalPumpResponse,
)


class CentrifugalPumpService:
    @staticmethod
    def simulate(req: CentrifugalPumpRequest) -> CentrifugalPumpResponse:
        # Pump Affinity Laws:
        # Q2 / Q1 = N2 / N1
        # H2 / H1 = (N2 / N1)^2
        ratio = req.target_speed_rpm / req.base_speed_rpm
        q2 = req.base_flow_m3_h * ratio
        h2 = req.base_head_m * (ratio ** 2)

        q2_m3_s = q2 / 3600.0
        p_hyd_kw = (req.fluid_density_kg_m3 * 9.81 * q2_m3_s * h2) / 1000.0
        p_brake_kw = p_hyd_kw / req.pump_efficiency

        return CentrifugalPumpResponse(
            scaled_flow_m3_h=round(q2, 2),
            scaled_head_m=round(h2, 2),
            hydraulic_power_kw=round(p_hyd_kw, 2),
            brake_power_kw=round(p_brake_kw, 2),
            speed_ratio=round(ratio, 3),
        )
