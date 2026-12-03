from services.chemistry.app.models.npsh import NpshRequest, NpshResponse


class NpshService:
    @staticmethod
    def simulate(req: NpshRequest) -> NpshResponse:
        # NPSHa = (P_s - P_v) / (rho * g) + h_z - h_f
        gamma = req.fluid_density_kg_m3 * 9.81
        pressure_head_m = ((req.suction_pressure_kpa - req.vapor_pressure_kpa) * 1000.0) / gamma
        npsha = pressure_head_m + req.static_suction_head_m - req.suction_friction_loss_m
        margin = npsha - req.npsh_required_m
        ratio = npsha / req.npsh_required_m

        return NpshResponse(
            npsh_available_m=round(npsha, 2),
            cavitation_margin_m=round(margin, 2),
            is_cavitating=npsha < req.npsh_required_m,
            safety_ratio=round(ratio, 2),
        )
