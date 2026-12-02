import math
from services.chemistry.app.models.leaching import LeachingRequest, LeachingResponse


class LeachingService:
    @staticmethod
    def simulate(req: LeachingRequest) -> LeachingResponse:
        # Ash/product-layer diffusion-controlled shrinking core model (spherical particles):
        # tau = (rho_B * R^2) / (6 * b * D_e * C_A)
        r_m = req.particle_radius_mm / 1000.0
        tau_s = (req.solid_density_mol_m3 * (r_m ** 2)) / (
            6.0 * req.stoich_coeff_b * req.effective_diffusivity_m2_s * req.reactant_conc_mol_m3
        )
        tau_min = tau_s / 60.0
        t_ratio = min(1.0, req.reaction_time_min / max(tau_min, 1e-9))

        # Solve 1 - 3*(1 - X)^(2/3) + 2*(1 - X) = t / tau via bisection for u = (1 - X)^(1/3)
        lo, hi = 0.0, 1.0
        for _ in range(40):
            mid = 0.5 * (lo + hi)
            f_mid = 1.0 - 3.0 * (mid ** 2) + 2.0 * (mid ** 3)
            if f_mid > t_ratio:
                lo = mid
            else:
                hi = mid
        u = 0.5 * (lo + hi)
        x_b = 1.0 - (u ** 3)
        r_core_mm = req.particle_radius_mm * u
        ash_mm = req.particle_radius_mm - r_core_mm

        return LeachingResponse(
            tau_complete_min=round(tau_min, 2),
            conversion_fraction=round(x_b, 4),
            unreacted_core_radius_mm=round(r_core_mm, 3),
            ash_layer_thickness_mm=round(ash_mm, 3),
        )
