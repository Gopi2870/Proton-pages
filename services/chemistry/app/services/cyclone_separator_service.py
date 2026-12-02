import math
from typing import List

from app.models.cyclone_separator import (
    CycloneSeparatorRequest,
    CycloneSeparatorResponse,
    GradeEfficiencyPoint,
)


class CycloneSeparatorService:
    """Scientific engine for Cyclone Separator (Lapple Cut-Diameter & Grade Efficiency)."""

    @classmethod
    def simulate(cls, req: CycloneSeparatorRequest) -> CycloneSeparatorResponse:
        # Standard Stairmand high-efficiency proportions: W = D/4, H = D/2, De = D/2
        d_c = req.cyclone_diameter_m
        w = 0.25 * d_c
        h = 0.50 * d_c
        d_e = 0.50 * d_c

        # Lapple cut diameter d50 (m)
        num = 9.0 * req.gas_viscosity_pas * w
        den = (
            2.0
            * math.pi
            * req.effective_turns_ne
            * req.inlet_velocity_ms
            * max(1.0, req.particle_density_kgm3 - req.gas_density_kgm3)
        )
        d50_m = math.sqrt(num / den)
        d50_um = d50_m * 1e6

        target_eff = 100.0 / (1.0 + (d50_um / req.target_particle_um) ** 2)

        # Shepherd & Lapple pressure drop (K = 16 for tangential inlet)
        nh = 16.0 * (h * w) / (d_e ** 2)
        dp_pa = 0.5 * req.gas_density_kgm3 * (req.inlet_velocity_ms ** 2) * nh

        sizes_um = [0.5, 1.0, 2.0, 3.0, 5.0, 7.5, 10.0, 15.0, 20.0, 30.0, 40.0, 50.0]
        curve: List[GradeEfficiencyPoint] = [
            GradeEfficiencyPoint(
                particle_um=s,
                efficiency_pct=round(100.0 / (1.0 + (d50_um / s) ** 2), 2),
            )
            for s in sizes_um
        ]

        return CycloneSeparatorResponse(
            cut_diameter_um=round(d50_um, 3),
            target_efficiency_pct=round(target_eff, 2),
            pressure_drop_pa=round(dp_pa, 2),
            inlet_width_m=round(w, 3),
            inlet_height_m=round(h, 3),
            grade_curve=curve,
        )
