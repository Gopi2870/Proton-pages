export interface IonExchangeRequest {
  resin_capacity_eq_l: number;
  bed_volume_l: number;
  flow_rate_l_min: number;
  inlet_hardness_eq_l: number;
  thomas_k_l_eq_min: number;
}

export interface BreakthroughPoint {
  time_min: number;
  c_over_c0: number;
}

export interface IonExchangeResponse {
  stoichiometric_time_min: number;
  breakthrough_time_5pct_min: number;
  bed_volumes_treated: number;
  curve: BreakthroughPoint[];
}
