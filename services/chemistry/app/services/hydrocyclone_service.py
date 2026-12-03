import math
from services.chemistry.app.models.hydrocyclone import (
    HydrocycloneRequest,
    HydrocycloneResponse,
)


class HydrocycloneService:
    @staticmethod
    def simulate(req: HydrocycloneRequest) -> HydrocycloneResponse:
        # Simplified Plitt-style hydrocyclone correlation:
        # d50c scales with D_c^0.46 * exp(0.063 * phi) / (dP^0.25 * sqrt(rho_s - rho_l))
        delta_rho_sg = max(0.2, (req.particle_density_kg_m3 - req.liquid_density_kg_m3) / 1000.0)
        d50c_um = (
            120.0
            * (req.cyclone_diameter_m ** 0.46)
            * math.exp(0.063 * req.feed_solids_vol_pct)
            / ((req.inlet_pressure_kpa ** 0.25) * math.sqrt(delta_rho_sg))
        )
        m_sharp = 2.2
        # Plitt Rosin-Rammler partition curve: E_c = 1 - exp(-0.693 * (d / d50c)^m)
        ratio = req.particle_diameter_um / max(d50c_um, 1e-6)
        eff = 1.0 - math.exp(-0.693 * (ratio ** m_sharp))
        # Throughput Q ~ 0.95 * D_c^2 * sqrt(dP) [m^3/h]
        q_m3_h = 28.0 * (req.cyclone_diameter_m ** 2) * math.sqrt(req.inlet_pressure_kpa)

        return HydrocycloneResponse(
            cut_size_d50c_um=round(d50c_um, 2),
            underflow_partition_efficiency=round(eff, 4),
            volumetric_throughput_m3_h=round(q_m3_h, 2),
            sharpness_parameter_m=m_sharp,
        )
