export interface RotaryFiltrationRequest {
  pressure_drop_pa: number;
  slurry_conc_kg_m3: number;
  filtrate_viscosity_pas: number;
  alpha_0: number;
  compressibility_s: number;
  medium_resistance_rm: number;
  drum_area_m2: number;
  submergence_fraction: number;
  drum_speed_rpm: number;
}

export interface FiltrationTimePoint {
  time_s: number;
  filtrate_vol_per_area_m: number;
  t_over_v_s_m: number;
}

export interface RotaryFiltrationResponse {
  specific_cake_resistance_m_kg: number;
  cycle_time_s: number;
  filtration_time_s: number;
  filtrate_rate_m3_h: number;
  dry_cake_rate_kg_h: number;
  curve: FiltrationTimePoint[];
}
