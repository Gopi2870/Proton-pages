import math
from typing import List

from app.models.bioreactor_monod import (
    BioreactorMonodRequest,
    BioreactorMonodResponse,
    ChemostatCurvePoint,
)


class BioreactorMonodService:
    """Scientific engine for Chemostat Bioreactor & Monod Cell Growth Kinetics."""

    @classmethod
    def simulate(cls, req: BioreactorMonodRequest) -> BioreactorMonodResponse:
        mu_max = req.mu_max_h_inv
        ks = req.ks_g_l
        yxs = req.yield_yxs
        s0 = req.feed_substrate_s0_g_l
        d = req.dilution_rate_h_inv

        d_crit = mu_max * (s0 / (ks + s0))
        d_opt = mu_max * (1.0 - math.sqrt(ks / (ks + s0)))
        washout = d >= d_crit

        if washout or d >= mu_max:
            s_ss = s0
            x_ss = 0.0
        else:
            s_ss = (ks * d) / (mu_max - d)
            x_ss = max(0.0, yxs * (s0 - s_ss))

        prod = d * x_ss

        curve: List[ChemostatCurvePoint] = []
        steps = 14
        for i in range(1, steps + 1):
            d_i = (d_crit * 1.05 * i) / steps
            if d_i >= d_crit or d_i >= mu_max:
                s_i = s0
                x_i = 0.0
            else:
                s_i = (ks * d_i) / (mu_max - d_i)
                x_i = max(0.0, yxs * (s0 - s_i))
            curve.append(
                ChemostatCurvePoint(
                    dilution_rate=round(d_i, 4),
                    biomass_x_g_l=round(x_i, 3),
                    substrate_s_g_l=round(s_i, 3),
                    productivity_g_l_h=round(d_i * x_i, 3),
                )
            )

        return BioreactorMonodResponse(
            d_critical_h_inv=round(d_crit, 4),
            d_optimal_h_inv=round(d_opt, 4),
            washout=washout,
            steady_substrate_g_l=round(s_ss, 4),
            steady_biomass_g_l=round(x_ss, 3),
            biomass_productivity_g_l_h=round(prod, 3),
            curve=curve,
        )
