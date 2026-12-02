export interface RotaryFilterRequest {
  pressure_drop_kpa: number;
  drum_area_m2: number;
  submergence_fraction: number;
  cycle_time_s: number;
  slurry_conc_kg_m3: number;
  cake_resistance_m_kg: number;
  viscosity_pa_s: number;
}

export interface RotaryFilterResponse {
  filtrate_volume_per_cycle_m3: number;
  filtrate_flow_rate_m3_h: number;
  cake_production_kg_h: number;
  cake_thickness_mm: number;
}
