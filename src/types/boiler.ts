export interface BoilerRequest {
  steam_flow_tph: number;
  steam_enthalpy_kj_kg: number;
  feedwater_enthalpy_kj_kg: number;
  fuel_flow_kg_h: number;
  fuel_hhv_kj_kg: number;
}

export interface BoilerResponse {
  thermal_efficiency_pct: number;
  heat_output_mw: number;
  fuel_heat_input_mw: number;
  evaporation_ratio: number;
  total_heat_loss_pct: number;
}
