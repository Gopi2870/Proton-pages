export interface CoolingTowerRequest {
  water_inlet_temp_c: number;
  water_outlet_temp_c: number;
  air_wet_bulb_temp_c: number;
  water_flow_kg_s: number;
  liquid_to_gas_ratio: number;
}

export interface MerkelCurvePoint {
  water_temp_c: number;
  sat_enthalpy_kj_kg: number;
  air_enthalpy_kj_kg: number;
}

export interface CoolingTowerResponse {
  cooling_range_c: number;
  approach_c: number;
  merkel_ntu: number;
  evaporation_loss_kg_s: number;
  evaporation_loss_pct: number;
  air_outlet_enthalpy_kj_kg: number;
  curve: MerkelCurvePoint[];
}
