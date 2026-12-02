import math
from typing import List

from app.models.tray_dryer import (
    DryingCurvePoint,
    TrayDryerRequest,
    TrayDryerResponse,
)


class TrayDryerService:
    """Scientific engine for Tray Dryer (Constant-Rate & Falling-Rate Kinetics)."""

    @classmethod
    def simulate(cls, req: TrayDryerRequest) -> TrayDryerResponse:
        ws = req.dry_solid_mass_kg
        area = req.drying_area_m2
        nc = req.constant_rate_nc_kg_m2_h
        x0 = req.initial_moisture_x0
        xc = min(x0 - 0.01, req.critical_moisture_xc)
        x_star = min(xc - 0.01, req.equilibrium_moisture_xstar)
        xf = max(x_star + 0.005, min(xc, req.final_moisture_xf))

        t_const = (ws * (x0 - xc)) / (area * nc)
        t_fall = ((ws * (xc - x_star)) / (area * nc)) * math.log((xc - x_star) / (xf - x_star))
        t_total = t_const + t_fall
        water_kg = ws * (x0 - xf)

        curve: List[DryingCurvePoint] = []
        steps = 12
        for i in range(steps + 1):
            t_i = (t_total * i) / steps
            if t_i <= t_const:
                x_i = x0 - (area * nc / ws) * t_i
                r_i = nc
            else:
                dt_f = t_i - t_const
                x_i = x_star + (xc - x_star) * math.exp(-(area * nc * dt_f) / (ws * (xc - x_star)))
                r_i = nc * ((x_i - x_star) / (xc - x_star))
            curve.append(
                DryingCurvePoint(
                    time_h=round(t_i, 3),
                    moisture_x=round(x_i, 4),
                    drying_rate_kg_m2_h=round(r_i, 3),
                )
            )

        return TrayDryerResponse(
            constant_rate_time_h=round(t_const, 3),
            falling_rate_time_h=round(t_fall, 3),
            total_drying_time_h=round(t_total, 3),
            water_removed_kg=round(water_kg, 2),
            curve=curve,
        )
