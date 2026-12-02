import math
from typing import List

from app.models.centrifuge_separation import (
    CentrifugeCurvePoint,
    CentrifugeRequest,
    CentrifugeResponse,
)


class CentrifugeSeparationService:
    """Scientific engine for Tubular-Bowl Centrifugal Separation (Ambler Sigma Factor)."""

    G = 9.80665

    @classmethod
    def simulate(cls, req: CentrifugeRequest) -> CentrifugeResponse:
        r2 = req.bowl_radius_m
        r1 = min(r2 - 0.005, req.liquid_inner_radius_m)
        q_m3_s = req.feed_flow_l_min / 60000.0
        drho = max(10.0, req.particle_density_kgm3 - req.fluid_density_kgm3)

        def calc_at_rpm(rpm: float) -> tuple[float, float, float, float]:
            omega = (2.0 * math.pi * rpm) / 60.0
            rcf = ((omega ** 2) * r2) / cls.G
            vol = math.pi * ((r2 ** 2) - (r1 ** 2)) * req.bowl_length_m
            sigma = (vol * (omega ** 2)) / (cls.G * math.log(r2 / r1))
            # Q = 2 * v_g * Sigma => v_g = Q / (2 * Sigma) = drho * d50^2 * g / (18 * mu)
            v_g = q_m3_s / (2.0 * sigma)
            d50_m = math.sqrt((18.0 * req.fluid_viscosity_pas * v_g) / (drho * cls.G))
            return omega, rcf, sigma, d50_m * 1e6

        omega, rcf, sigma, d50_um = calc_at_rpm(req.speed_rpm)

        curve: List[CentrifugeCurvePoint] = []
        for i in range(1, 11):
            rpm_i = req.speed_rpm * (0.2 * i)
            _, _, sig_i, d_i = calc_at_rpm(rpm_i)
            curve.append(
                CentrifugeCurvePoint(
                    speed_rpm=round(rpm_i, 0),
                    sigma_m2=round(sig_i, 2),
                    cut_size_um=round(d_i, 3),
                )
            )

        return CentrifugeResponse(
            angular_velocity_rad_s=round(omega, 2),
            relative_centrifugal_force_g=round(rcf, 1),
            sigma_factor_m2=round(sigma, 2),
            cut_diameter_um=round(d50_um, 3),
            throughput_m3_h=round(q_m3_s * 3600.0, 3),
            curve=curve,
        )
