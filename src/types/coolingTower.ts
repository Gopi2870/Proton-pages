export interface CoolingTowerRequest {
  water_inlet_temp_c: number;
  water_outlet_temp_c: number;
  air_wet_bulb_temp_c: number;
  liquid_to_gas_ratio: number;
}

export interface CoolingTowerResponse {
  cooling_range_c: number;
  approach_c: number;
  merkel_ntu: number;
  effectiveness: number;
}
