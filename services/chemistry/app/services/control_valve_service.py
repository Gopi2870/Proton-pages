import math
from services.chemistry.app.models.control_valve import (
    ControlValveRequest,
    ControlValveResponse,
)


class ControlValveService:
    @staticmethod
    def simulate(req: ControlValveRequest) -> ControlValveResponse:
        # ISA/IEC liquid valve sizing:
        # Kv = Q (m3/h) * sqrt(G_f / dP_bar)
        # Cv (gpm/sqrt(psi)) = 1.156 * Kv
        kv = req.flow_rate_m3_h * math.sqrt(req.specific_gravity / req.pressure_drop_bar)
        cv = 1.156 * kv
        x = req.valve_opening_pct / 100.0
        eq_pct = req.rangeability_r ** (x - 1.0)

        return ControlValveResponse(
            required_cv_gpm=round(cv, 2),
            required_kv_m3_h=round(kv, 2),
            equal_pct_flow_fraction=round(eq_pct, 4),
            linear_flow_fraction=round(x, 4),
        )
