from services.chemistry.app.models.steam_turbine import (
    SteamTurbineRequest,
    SteamTurbineResponse,
)


class SteamTurbineService:
    @staticmethod
    def simulate(req: SteamTurbineRequest) -> SteamTurbineResponse:
        # h2 = h1 - eta_t * (h1 - h2s)
        dh_s = max(10.0, req.inlet_enthalpy_kj_kg - req.isentropic_exit_enthalpy_kj_kg)
        dh_actual = req.isentropic_efficiency * dh_s
        h2 = req.inlet_enthalpy_kj_kg - dh_actual

        power_mw = (req.steam_mass_flow_kg_s * dh_actual) / 1000.0
        q_in_mw = (req.steam_mass_flow_kg_s * (req.inlet_enthalpy_kj_kg - req.condensate_enthalpy_kj_kg)) / 1000.0
        eta_th = power_mw / max(q_in_mw, 1e-6)

        return SteamTurbineResponse(
            actual_exit_enthalpy_kj_kg=round(h2, 1),
            shaft_power_mw=round(power_mw, 3),
            heat_added_mw=round(q_in_mw, 3),
            rankine_thermal_efficiency=round(eta_th, 4),
        )
