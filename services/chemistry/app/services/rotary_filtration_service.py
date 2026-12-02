import math
from typing import List

from app.models.rotary_filtration import (
    FiltrationTimePoint,
    RotaryFiltrationRequest,
    RotaryFiltrationResponse,
)


class RotaryFiltrationService:
    """Scientific engine for Constant-Pressure & Rotary Vacuum Drum Filtration (Ruth Equation)."""

    @classmethod
    def simulate(cls, req: RotaryFiltrationRequest) -> RotaryFiltrationResponse:
        dp = req.pressure_drop_pa
        c = req.slurry_conc_kg_m3
        mu = req.filtrate_viscosity_pas
        alpha = req.alpha_0 * ((dp / 100000.0) ** req.compressibility_s)

        # Ruth's equation: t = (k_p / 2) * v^2 + b * v, where v = V/A
        k_p = (mu * alpha * c) / dp
        b = (mu * req.medium_resistance_rm) / dp

        t_cycle = 60.0 / req.drum_speed_rpm
        t_filt = t_cycle * req.submergence_fraction

        # Solve quadratic (k_p / 2) * v^2 + b * v - t_filt = 0
        disc = (b * b) + 2.0 * k_p * t_filt
        v_filt = (-b + math.sqrt(disc)) / k_p

        filtrate_rate_m3_h = (v_filt * req.drum_area_m2 / t_cycle) * 3600.0
        dry_cake_rate_kg_h = filtrate_rate_m3_h * c

        curve: List[FiltrationTimePoint] = []
        steps = 12
        for i in range(1, steps + 1):
            t_i = (t_filt * i) / steps
            v_i = (-b + math.sqrt((b * b) + 2.0 * k_p * t_i)) / k_p
            curve.append(
                FiltrationTimePoint(
                    time_s=round(t_i, 2),
                    filtrate_vol_per_area_m=round(v_i, 5),
                    t_over_v_s_m=round(t_i / max(v_i, 1e-9), 2),
                )
            )

        return RotaryFiltrationResponse(
            specific_cake_resistance_m_kg=round(alpha, 2),
            cycle_time_s=round(t_cycle, 2),
            filtration_time_s=round(t_filt, 2),
            filtrate_rate_m3_h=round(filtrate_rate_m3_h, 3),
            dry_cake_rate_kg_h=round(dry_cake_rate_kg_h, 2),
            curve=curve,
        )
