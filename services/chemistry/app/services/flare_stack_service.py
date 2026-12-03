import math
from services.chemistry.app.models.flare_stack import (
    FlareStackRequest,
    FlareStackResponse,
)


class FlareStackService:
    @staticmethod
    def simulate(req: FlareStackRequest) -> FlareStackResponse:
        # API 521 point-source thermal radiation model:
        # K = (tau * F * Q) / (4 * pi * R^2)
        q_kw = req.gas_mass_flow_kg_s * req.gas_lhv_kj_kg
        q_mw = q_kw / 1000.0
        flux_kw_m2 = (req.transmissivity_tau * req.radiant_fraction_f * q_kw) / (
            4.0 * math.pi * (req.distance_from_flame_m ** 2)
        )
        # API 521 continuous personnel exposure limit ~ 1.58 kW/m^2
        limit_kw_m2 = 1.58

        return FlareStackResponse(
            heat_release_mw=round(q_mw, 2),
            heat_flux_kw_m2=round(flux_kw_m2, 3),
            safe_for_continuous_work=flux_kw_m2 <= limit_kw_m2,
            api521_limit_kw_m2=limit_kw_m2,
        )
