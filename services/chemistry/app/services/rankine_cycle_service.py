import math
from typing import List

from app.models.rankine_cycle import (
    RankineCurvePoint,
    RankineCycleRequest,
    RankineCycleResponse,
)


class RankineCycleService:
    """Scientific engine for Steam Rankine Power Cycle."""

    @classmethod
    def simulate(cls, req: RankineCycleRequest) -> RankineCycleResponse:
        # Simplified superheated steam enthalpy correlations (kJ/kg)
        def calc_at_p(p_bar: float) -> tuple[float, float, float, float]:
            # Condenser saturated liquid enthalpy (~191.8 kJ/kg at 0.1 bar)
            t_cond_c = 45.8 + 15.0 * math.log(req.condenser_pressure_bar / 0.1)
            h1 = 4.184 * t_cond_c
            # Pump work w_p = v * dP / eta_p (v ~ 0.00101 m3/kg, 1 bar = 100 kPa)
            w_p = (0.00101 * (p_bar - req.condenser_pressure_bar) * 100.0) / req.pump_efficiency
            h2 = h1 + w_p
            # Turbine inlet enthalpy h3 (superheated steam)
            h3 = 2501.0 + 2.05 * req.turbine_inlet_temp_c - 1.8 * p_bar
            # Isentropic expansion enthalpy drop
            pr = p_bar / req.condenser_pressure_bar
            w_t_s = 280.0 * math.log(max(1.1, pr)) * (1.0 + 0.0006 * (req.turbine_inlet_temp_c - 400.0))
            w_t = w_t_s * req.turbine_efficiency
            q_in = max(500.0, h3 - h2)
            w_net = max(10.0, w_t - w_p)
            eta_th = (w_net / q_in) * 100.0
            bwr = (w_p / max(1.0, w_t)) * 100.0
            return w_net, q_in, eta_th, bwr

        w_net, q_in, eta_th, bwr = calc_at_p(req.boiler_pressure_bar)
        net_mw = (req.steam_mass_flow_kg_s * w_net) / 1000.0
        q_mw = (req.steam_mass_flow_kg_s * q_in) / 1000.0
        ssc = 3600.0 / w_net

        curve: List[RankineCurvePoint] = []
        for p_i in [20.0, 40.0, 60.0, 80.0, 100.0, 120.0, 150.0, 180.0]:
            wn, _, et, _ = calc_at_p(p_i)
            curve.append(
                RankineCurvePoint(
                    boiler_pressure_bar=p_i,
                    thermal_efficiency_pct=round(et, 2),
                    net_power_mw=round((req.steam_mass_flow_kg_s * wn) / 1000.0, 3),
                )
            )

        return RankineCycleResponse(
            net_power_mw=round(net_mw, 3),
            boiler_heat_mw=round(q_mw, 3),
            thermal_efficiency_pct=round(eta_th, 2),
            back_work_ratio_pct=round(bwr, 3),
            specific_steam_kg_kwh=round(ssc, 3),
            curve=curve,
        )
