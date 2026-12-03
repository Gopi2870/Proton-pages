export interface SteamTurbineRequest {
  inlet_enthalpy_kj_kg: number;
  isentropic_exit_enthalpy_kj_kg: number;
  condensate_enthalpy_kj_kg: number;
  steam_mass_flow_kg_s: number;
  isentropic_efficiency: number;
}

export interface SteamTurbineResponse {
  actual_exit_enthalpy_kj_kg: number;
  shaft_power_mw: number;
  heat_added_mw: number;
  rankine_thermal_efficiency: number;
}
