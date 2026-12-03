import math
from services.chemistry.app.models.esp import EspRequest, EspResponse


class EspService:
    @staticmethod
    def simulate(req: EspRequest) -> EspResponse:
        # Deutsch-Anderson equation:
        # eta = 1 - exp(-w * A / Q)
        sca = req.collection_area_m2 / req.gas_flow_m3_s
        exponent = req.migration_velocity_m_s * sca
        eff = 1.0 - math.exp(-exponent)

        return EspResponse(
            specific_collection_area_s_m=round(sca, 2),
            collection_efficiency_pct=round(eff * 100.0, 2),
            outlet_penetration_pct=round((1.0 - eff) * 100.0, 2),
            deutsch_exponent=round(exponent, 3),
        )
