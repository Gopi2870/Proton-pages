export interface ControlValveRequest {
  flow_rate_m3_h: number;
  pressure_drop_bar: number;
  specific_gravity: number;
  valve_opening_pct: number;
  rangeability_r: number;
}

export interface ControlValveResponse {
  required_cv_gpm: number;
  required_kv_m3_h: number;
  equal_pct_flow_fraction: number;
  linear_flow_fraction: number;
}
