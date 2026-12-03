import math
from services.chemistry.app.models.cooling_tower import CoolingTowerRequest, CoolingTowerResponse


def _sat_enthalpy_kj_kg(t_c: float) -> float:
    # Approximate saturated air enthalpy (kJ/kg dry air) between 10C and 55C
    return 9.5 + 1.8 * t_c + 0.045 * (t_c ** 2)


class CoolingTowerService:
    @staticmethod
    def simulate(req: CoolingTowerRequest) -> CoolingTowerResponse:
        t_in = req.water_inlet_temp_c
        t_out = min(req.water_outlet_temp_c, t_in - 1.0)
        t_wb = min(req.air_wet_bulb_temp_c, t_out - 0.5)

        cooling_range = t_in - t_out
        approach = t_out - t_wb
        effectiveness = cooling_range / max(t_in - t_wb, 0.1)

        # 4-point Chebyshev integration of Merkel's equation:
        # KaV/L = integral_{T_out}^{T_in} C_w / (h_s(T) - h_a(T)) dT
        c_w = 4.184
        h_a_in = _sat_enthalpy_kj_kg(t_wb)
        cheb_points = [0.1, 0.4, 0.6, 0.9]
        sum_inv = 0.0
        for p in cheb_points:
            t_w = t_out + p * cooling_range
            h_s = _sat_enthalpy_kj_kg(t_w)
            h_a = h_a_in + req.liquid_to_gas_ratio * c_w * (t_w - t_out)
            driving = max(0.5, h_s - h_a)
            sum_inv += 1.0 / driving

        merkel_ntu = (c_w * cooling_range / 4.0) * sum_inv

        return CoolingTowerResponse(
            cooling_range_c=round(cooling_range, 2),
            approach_c=round(approach, 2),
            merkel_ntu=round(merkel_ntu, 3),
            effectiveness=round(effectiveness, 4),
        )
