from services.chemistry.app.models.ergun import ErgunRequest, ErgunResponse


class ErgunService:
    @staticmethod
    def simulate(req: ErgunRequest) -> ErgunResponse:
        dp_m = req.particle_diameter_mm / 1000.0
        eps = req.void_fraction
        one_minus_eps = 1.0 - eps
        eps3 = eps ** 3

        # Ergun equation:
        # dP / L = 150 * (1 - eps)^2 / eps^3 * (mu * v0 / dp^2) + 1.75 * (1 - eps) / eps^3 * (rho * v0^2 / dp)
        viscous_grad = 150.0 * ((one_minus_eps ** 2) / eps3) * (
            (req.fluid_viscosity_pa_s * req.superficial_velocity_m_s) / (dp_m ** 2)
        )
        inertial_grad = 1.75 * (one_minus_eps / eps3) * (
            (req.fluid_density_kg_m3 * (req.superficial_velocity_m_s ** 2)) / dp_m
        )
        dp_total = (viscous_grad + inertial_grad) * req.bed_length_m

        re_p = (req.fluid_density_kg_m3 * req.superficial_velocity_m_s * dp_m) / (
            req.fluid_viscosity_pa_s * one_minus_eps
        )
        if re_p < 10:
            regime = "Laminar (Blake-Kozeny)"
        elif re_p > 1000:
            regime = "Turbulent (Burke-Plummer)"
        else:
            regime = "Transitional (Ergun)"

        return ErgunResponse(
            viscous_term_pa_m=round(viscous_grad, 2),
            inertial_term_pa_m=round(inertial_grad, 2),
            pressure_drop_pa=round(dp_total, 1),
            particle_reynolds=round(re_p, 2),
            flow_regime=regime,
        )
