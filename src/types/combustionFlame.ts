export type FuelType = 'methane' | 'ethane' | 'propane' | 'hydrogen';

export interface CombustionFlameRequest {
  fuel: FuelType;
  equivalence_ratio_phi: number;
  inlet_temp_c: number;
  heat_loss_pct: number;
}

export interface FlameCurvePoint {
  equivalence_ratio: number;
  flame_temp_c: number;
}

export interface CombustionFlameResponse {
  fuel: FuelType;
  stoich_afr_mass: number;
  actual_afr_mass: number;
  excess_air_pct: number;
  adiabatic_flame_temp_c: number;
  flue_co2_pct: number;
  flue_h2o_pct: number;
  flue_o2_pct: number;
  curve: FlameCurvePoint[];
}
