import math
from services.chemistry.app.models.pipe_friction import (
    PipeFrictionRequest,
    PipeFrictionResponse,
)


class PipeFrictionService:
    @staticmethod
    def simulate(req: PipeFrictionRequest) -> PipeFrictionResponse:
        d_m = req.pipe_diameter_mm / 1000.0
        re = (req.fluid_density_kg_m3 * req.velocity_m_s * d_m) / req.fluid_viscosity_pa_s

        if re < 2300.0:
            f_d = 64.0 / max(re, 1.0)
            regime = "Laminar"
        else:
            # Haaland explicit approximation to Colebrook-White
            rel_rough = (req.roughness_mm / req.pipe_diameter_mm) / 3.7
            inv_sqrt_f = -1.8 * math.log10((rel_rough ** 1.11) + (6.9 / re))
            f_d = 1.0 / (inv_sqrt_f ** 2)
            regime = "Transitional" if re < 4000.0 else "Turbulent"

        # Darcy-Weisbach equation
        dp_pa = f_d * (req.pipe_length_m / d_m) * 0.5 * req.fluid_density_kg_m3 * (req.velocity_m_s ** 2)
        head_m = dp_pa / (req.fluid_density_kg_m3 * 9.81)

        return PipeFrictionResponse(
            reynolds_number=round(re, 1),
            darcy_friction_factor=round(f_d, 5),
            pressure_drop_kpa=round(dp_pa / 1000.0, 2),
            head_loss_m=round(head_m, 2),
            flow_regime=regime,
        )
