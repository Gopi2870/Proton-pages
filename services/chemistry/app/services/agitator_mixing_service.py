from typing import List

from app.models.agitator_mixing import (
    AgitatorMixingRequest,
    AgitatorMixingResponse,
    MixingCurvePoint,
)


class AgitatorMixingService:
    """Scientific engine for Stirred-Tank Mixing & Rushton Turbine Scale-Up."""

    @staticmethod
    def power_number(re_i: float) -> float:
        if re_i < 10.0:
            return 70.0 / max(re_i, 0.1)
        if re_i < 10000.0:
            return 5.0 + 65.0 / (re_i ** 0.5)
        return 5.0  # Fully turbulent Rushton turbine N_p ~ 5.0

    @classmethod
    def simulate(cls, req: AgitatorMixingRequest) -> AgitatorMixingResponse:
        d = req.impeller_diameter_m
        rho = req.fluid_density_kgm3
        mu = req.fluid_viscosity_pas

        def calc_at_rpm(rpm: float) -> tuple[float, float, float, float]:
            n_rps = rpm / 60.0
            re_i = (rho * n_rps * (d ** 2)) / mu
            np_val = cls.power_number(re_i)
            p_kw = (np_val * rho * (n_rps ** 3) * (d ** 5)) / 1000.0
            q_m3_s = 0.75 * n_rps * (d ** 3)
            return re_i, np_val, p_kw, q_m3_s

        re_i, np_val, p_kw, q_m3_s = calc_at_rpm(req.impeller_speed_rpm)
        p_vol = p_kw / req.tank_volume_m3

        curve: List[MixingCurvePoint] = []
        for i in range(1, 9):
            rpm_i = req.impeller_speed_rpm * (0.25 * i)
            re_k, _, p_k, _ = calc_at_rpm(rpm_i)
            curve.append(
                MixingCurvePoint(
                    speed_rpm=round(rpm_i, 1),
                    reynolds_impeller=round(re_k, 1),
                    power_kw=round(p_k, 3),
                )
            )

        return AgitatorMixingResponse(
            reynolds_impeller=round(re_i, 1),
            power_number_np=round(np_val, 3),
            shaft_power_kw=round(p_kw, 3),
            power_per_volume_kw_m3=round(p_vol, 3),
            pumping_rate_m3_s=round(q_m3_s, 4),
            curve=curve,
        )
