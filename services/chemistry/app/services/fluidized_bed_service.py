import math
from typing import List

from app.models.fluidized_bed import (
    FluidizationCurvePoint,
    FluidizedBedRequest,
    FluidizedBedResponse,
)


class FluidizedBedService:
    """Scientific engine for Fluidized Bed Hydrodynamics (Wen-Yu, Ergun, Richardson-Zaki)."""

    G = 9.80665

    @classmethod
    def simulate(cls, req: FluidizedBedRequest) -> FluidizedBedResponse:
        dp = req.particle_diameter_m
        rho_p = req.particle_density_kgm3
        rho_g = req.gas_density_kgm3
        mu = req.gas_viscosity_pas
        eps_mf = req.void_fraction_mf

        # 1. Archimedes number Ar
        ar = (dp ** 3) * rho_g * max(1.0, rho_p - rho_g) * cls.G / (mu ** 2)

        # 2. Wen-Yu correlation for Re_mf and U_mf
        re_mf = math.sqrt(33.7 ** 2 + 0.0408 * ar) - 33.7
        u_mf = (re_mf * mu) / (rho_g * dp)

        # 3. Terminal settling velocity U_t (Haider-Levenspiel / Stokes-Newton blend)
        d_star = ar ** (1.0 / 3.0)
        u_star = 1.0 / ((18.0 / (d_star ** 2)) + (0.591 / math.sqrt(d_star)))
        u_t = u_star * ((mu * max(1.0, rho_p - rho_g) * cls.G) / (rho_g ** 2)) ** (1.0 / 3.0)

        # 4. Fluidized bed pressure drop plateau
        dp_fluidized = max(1.0, rho_p - rho_g) * (1.0 - eps_mf) * cls.G * req.static_bed_height_m

        # 5. Operating regime & bed expansion
        u0 = req.superficial_velocity_ms
        if u0 < u_mf:
            regime = "Fixed Bed (Packed)"
            eps_exp = eps_mf
            h_exp = req.static_bed_height_m
        elif u0 <= u_t:
            regime = "Fluidized Bed (Bubbling / Turbulent)"
            # Richardson-Zaki expansion index n ~ 3.5 for intermediate Re
            n_rz = 3.5
            eps_exp = min(0.95, max(eps_mf, (u0 / max(u_t, 1e-6)) ** (1.0 / n_rz)))
            h_exp = req.static_bed_height_m * ((1.0 - eps_mf) / (1.0 - eps_exp))
        else:
            regime = "Pneumatic Transport / Entrainment (u0 > U_t)"
            eps_exp = 0.96
            h_exp = req.static_bed_height_m * ((1.0 - eps_mf) / (1.0 - eps_exp))

        # 6. Pressure drop vs velocity curve
        u_max = max(u_t * 1.1, u0 * 1.3, u_mf * 3.0)
        steps = 15
        curve: List[FluidizationCurvePoint] = []
        for i in range(1, steps + 1):
            u = (u_max * i) / steps
            if u < u_mf:
                dp_val = dp_fluidized * (u / max(u_mf, 1e-9))
                pt_regime = "Fixed"
            elif u <= u_t:
                dp_val = dp_fluidized
                pt_regime = "Fluidized"
            else:
                dp_val = dp_fluidized * 0.85
                pt_regime = "Entrained"
            curve.append(
                FluidizationCurvePoint(
                    velocity_ms=round(u, 4),
                    pressure_drop_pa=round(dp_val, 2),
                    regime=pt_regime,
                )
            )

        return FluidizedBedResponse(
            archimedes_number=round(ar, 2),
            reynolds_mf=round(re_mf, 4),
            u_mf_ms=round(u_mf, 5),
            u_terminal_ms=round(u_t, 4),
            operating_regime=regime,
            expanded_bed_height_m=round(h_exp, 3),
            expanded_void_fraction=round(eps_exp, 4),
            fluidized_pressure_drop_pa=round(dp_fluidized, 2),
            curve=curve,
        )
