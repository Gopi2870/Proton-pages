import math
from typing import List

from app.models.cooling_tower import (
    CoolingTowerRequest,
    CoolingTowerResponse,
    MerkelCurvePoint,
)


class CoolingTowerService:
    """Scientific engine for Cooling Tower Psychrometrics & Merkel NTU."""

    CP_WATER = 4.184  # kJ / (kg * K)

    @staticmethod
    def sat_enthalpy_kj_kg(temp_c: float) -> float:
        """Saturated moist air enthalpy H_s(T) in kJ/kg dry air at 1 atm."""
        # Magnus-Tetens saturation vapor pressure (kPa)
        p_sat = 0.61078 * math.exp((17.27 * temp_c) / (temp_c + 237.3))
        p_atm = 101.325
        y_sat = 0.622 * (p_sat / max(1.0, p_atm - p_sat))
        return 1.006 * temp_c + y_sat * (2501.0 + 1.86 * temp_c)

    @classmethod
    def simulate(cls, req: CoolingTowerRequest) -> CoolingTowerResponse:
        t_in = req.water_inlet_temp_c
        t_out = min(t_in - 0.5, req.water_outlet_temp_c)
        t_wb = min(t_out - 0.5, req.air_wet_bulb_temp_c)

        cooling_range = t_in - t_out
        approach = t_out - t_wb

        h_air_in = cls.sat_enthalpy_kj_kg(t_wb)
        h_air_out = h_air_in + req.liquid_to_gas_ratio * cls.CP_WATER * cooling_range

        # Merkel integral: NTU = integral_{t_out}^{t_in} (cp_w / (H_s(T) - H_air(T))) dT
        steps = 20
        dt = cooling_range / steps
        ntu = 0.0
        curve: List[MerkelCurvePoint] = []

        for i in range(steps + 1):
            t_w = t_out + i * dt
            h_s = cls.sat_enthalpy_kj_kg(t_w)
            h_a = h_air_in + req.liquid_to_gas_ratio * cls.CP_WATER * (t_w - t_out)
            driving = max(1.0, h_s - h_a)
            weight = 0.5 if (i == 0 or i == steps) else 1.0
            ntu += weight * (cls.CP_WATER / driving) * dt

            if i % 2 == 0:
                curve.append(
                    MerkelCurvePoint(
                        water_temp_c=round(t_w, 2),
                        sat_enthalpy_kj_kg=round(h_s, 2),
                        air_enthalpy_kj_kg=round(h_a, 2),
                    )
                )

        # Evaporation loss approx: 0.00085 * L * Range (or ~0.15% per deg C)
        evap_pct = 0.153 * cooling_range
        evap_kg_s = req.water_flow_kg_s * (evap_pct / 100.0)

        return CoolingTowerResponse(
            cooling_range_c=round(cooling_range, 2),
            approach_c=round(approach, 2),
            merkel_ntu=round(ntu, 4),
            evaporation_loss_kg_s=round(evap_kg_s, 3),
            evaporation_loss_pct=round(evap_pct, 2),
            air_outlet_enthalpy_kj_kg=round(h_air_out, 2),
            curve=curve,
        )
