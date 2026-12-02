export interface RefrigerationCycleRequest {
  evaporator_temp_c: number;
  condenser_temp_c: number;
  cooling_load_kw: number;
  compressor_efficiency: number;
}

export interface RefrigerationCurvePoint {
  condenser_temp_c: number;
  cop_carnot: number;
  cop_actual: number;
  compressor_power_kw: number;
}

export interface RefrigerationCycleResponse {
  cop_carnot: number;
  cop_actual: number;
  compressor_power_kw: number;
  condenser_heat_kw: number;
  tons_refrigeration: number;
  curve: RefrigerationCurvePoint[];
}
