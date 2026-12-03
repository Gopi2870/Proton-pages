export interface BaghouseRequest {
  gas_flow_m3_min: number;
  filter_cloth_area_m2: number;
  dust_loading_g_m3: number;
  cycle_time_min: number;
  specific_cake_resistance_k2: number;
}

export interface BaghouseResponse {
  air_to_cloth_ratio_m_min: number;
  cake_areal_density_g_m2: number;
  cake_pressure_drop_pa: number;
  total_pressure_drop_pa: number;
}
