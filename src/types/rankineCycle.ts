export interface RankineCycleRequest {
  boiler_pressure_bar: number;
  turbine_inlet_temp_c: number;
  condenser_pressure_bar: number;
  turbine_efficiency: number;
  pump_efficiency: number;
  steam_mass_flow_kg_s: number;
}

export interface RankineCurvePoint {
  boiler_pressure_bar: number;
  thermal_efficiency_pct: number;
  net_power_mw: number;
}

export interface RankineCycleResponse {
  net_power_mw: number;
  boiler_heat_mw: number;
  thermal_efficiency_pct: number;
  back_work_ratio_pct: number;
  specific_steam_kg_kwh: number;
  curve: RankineCurvePoint[];
}
