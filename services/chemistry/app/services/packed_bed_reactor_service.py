import math
from typing import List

from app.models.packed_bed_reactor import (
    AxialProfilePoint,
    EffectivenessCurvePoint,
    PackedBedRequest,
    PackedBedResponse,
)


class PackedBedReactorService:
    """Scientific engine for Packed-Bed Catalytic Reactors (Ergun, Thiele, Weisz-Prater)."""

    @staticmethod
    def compute_effectiveness_factor(phi: float, geometry: str) -> float:
        """Compute internal effectiveness factor eta for first-order reaction."""
        if phi < 1e-6:
            return 1.0
        if geometry == "slab":
            return math.tanh(phi) / phi
        if geometry == "cylinder":
            # Asymptotic/rational approximation for I1(phi)/(phi*I0(phi)) * 2
            # Using series for small phi and asymptotic for large phi
            if phi < 10.0:
                # 2 * I1(phi) / (phi * I0(phi))
                i0 = sum((phi / 2.0) ** (2 * k) / (math.factorial(k) ** 2) for k in range(18))
                i1 = sum(
                    (phi / 2.0) ** (2 * k + 1) / (math.factorial(k) * math.factorial(k + 1))
                    for k in range(18)
                )
                return (2.0 * i1) / (phi * i0)
            return 2.0 / phi
        # Default: sphere
        coth_phi = 1.0 / math.tanh(phi) if phi < 300.0 else 1.0
        return (3.0 / (phi * phi)) * (phi * coth_phi - 1.0)

    @classmethod
    def simulate(cls, req: PackedBedRequest) -> PackedBedResponse:
        # 1. Thiele modulus (first-order)
        phi = req.pellet_radius_m * math.sqrt(req.rate_constant_k / req.effective_diffusivity_de)
        eta = cls.compute_effectiveness_factor(phi, req.geometry)

        # 2. Weisz-Prater Criterion C_WP = (-r_obs * R^2) / (D_e * C_As)
        c_wp = (req.observed_rate_mol_m3_s * (req.pellet_radius_m ** 2)) / (
            req.effective_diffusivity_de * req.bulk_concentration_mol_m3
        )
        if c_wp < 0.3:
            regime = "Kinetic Control (Negligible Internal Diffusion Resistance)"
        elif c_wp <= 3.0:
            regime = "Intermediate Regime (Mixed Kinetic & Pore Diffusion Control)"
        else:
            regime = "Strong Pore Diffusion Limitation (Internal Mass-Transfer Control)"

        # 3. Ergun Equation for pressure drop per unit length (-dP/dz)
        dp_particle = 2.0 * req.pellet_radius_m
        eps = req.bed_void_fraction
        viscous_term = (
            150.0
            * req.fluid_viscosity_pas
            * req.superficial_velocity_ms
            * ((1.0 - eps) ** 2)
            / ((dp_particle ** 2) * (eps ** 3))
        )
        kinetic_term = (
            1.75
            * req.fluid_density_kgm3
            * (req.superficial_velocity_ms ** 2)
            * (1.0 - eps)
            / (dp_particle * (eps ** 3))
        )
        dp_dl = viscous_term + kinetic_term

        # 4. Axial integration of pressure ratio y = P/P0 and conversion X
        steps = 25
        dz = req.bed_length_m / steps
        alpha_l = (2.0 * dp_dl * req.bed_length_m) / req.inlet_pressure_pa
        tau = req.bed_length_m / req.superficial_velocity_ms
        k_eff = eta * req.rate_constant_k

        axial_profile: List[AxialProfilePoint] = []
        y = 1.0
        x = 0.0
        for i in range(steps + 1):
            z = i * dz
            # Analytical isothermal ideal-gas pressure ratio y = sqrt(1 - alpha * z / L)
            arg = max(0.01, 1.0 - (alpha_l * z / req.bed_length_m))
            y = math.sqrt(arg)
            # First-order conversion coupled with local pressure ratio y
            if i > 0:
                dx = k_eff * (1.0 - x) * y * (dz / req.superficial_velocity_ms)
                x = min(0.9999, x + dx)
            axial_profile.append(
                AxialProfilePoint(
                    position_m=round(z, 4),
                    pressure_ratio_y=round(y, 5),
                    conversion_x=round(x, 5),
                )
            )

        outlet_p = req.inlet_pressure_pa * y
        total_dp = req.inlet_pressure_pa - outlet_p

        # 5. Effectiveness factor curve across Thiele modulus [0.1 .. 20]
        phi_grid = [0.1, 0.2, 0.4, 0.7, 1.0, 1.5, 2.0, 3.0, 5.0, 8.0, 12.0, 16.0, 20.0]
        curve = [
            EffectivenessCurvePoint(
                thiele_modulus=p,
                effectiveness_factor=round(cls.compute_effectiveness_factor(p, req.geometry), 5),
            )
            for p in phi_grid
        ]

        return PackedBedResponse(
            geometry=req.geometry,
            thiele_modulus=round(phi, 4),
            effectiveness_factor=round(eta, 5),
            weisz_prater_cwp=round(c_wp, 4),
            regime=regime,
            ergun_dp_dl_pa_m=round(dp_dl, 2),
            total_pressure_drop_pa=round(total_dp, 2),
            outlet_pressure_pa=round(outlet_p, 2),
            outlet_conversion=round(x, 5),
            effectiveness_curve=curve,
            axial_profile=axial_profile,
        )
