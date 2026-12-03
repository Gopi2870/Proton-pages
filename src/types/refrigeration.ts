export interface RefrigerationRequest {
  evaporator_temp_c: number;
  condenser_temp_c: number;
  cooling_load_kw: number;
  carnot_fraction: number;
}

export interface RefrigerationResponse {
  carnot_cop: number;
  actual_cop: number;
  compressor_power_kw: number;
  condenser_heat_rejection_kw: number;
  tons_of_refrigeration: number;
}
