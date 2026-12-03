export interface EspRequest {
  collection_area_m2: number;
  gas_flow_m3_s: number;
  migration_velocity_m_s: number;
}

export interface EspResponse {
  specific_collection_area_s_m: number;
  collection_efficiency_pct: number;
  outlet_penetration_pct: number;
  deutsch_exponent: number;
}
