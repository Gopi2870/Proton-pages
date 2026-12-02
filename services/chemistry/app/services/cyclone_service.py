import math
from services.chemistry.app.models.cyclone import CycloneRequest, CycloneResponse


class CycloneService:
    @staticmethod
    def simulate(req: CycloneRequest) -> CycloneResponse:
        # Lapple cut-size diameter:
        # d_50 = sqrt((9 * mu * W) / (2 * pi * N_e * v_i * (rho_p - rho_g)))
        delta_rho = max(1.0, req.particle_density_kg_m3 - req.gas_density_kg_m3)
        d50_m = math.sqrt(
            (9.0 * req.gas_viscosity_pa_s * req.inlet_width_m)
            / (2.0 * math.pi * req.effective_turns * req.inlet_velocity_m_s * delta_rho)
        )
        d50_um = d50_m * 1e6

        # Lapple grade efficiency: eta = 1 / (1 + (d50 / d_p)^2)
        ratio = d50_um / max(req.particle_diameter_um, 1e-6)
        efficiency = 1.0 / (1.0 + ratio * ratio)

        # Shepherd-Lapple pressure drop estimate (~8 velocity heads)
        dp_pa = 8.0 * 0.5 * req.gas_density_kg_m3 * (req.inlet_velocity_m_s ** 2)

        return CycloneResponse(
            cut_size_d50_um=round(d50_um, 2),
            collection_efficiency=round(efficiency, 4),
            pressure_drop_pa=round(dp_pa, 1),
        )
