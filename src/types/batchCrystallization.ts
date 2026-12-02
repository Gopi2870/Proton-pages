export type CoolingProfile = 'linear' | 'cubic' | 'natural';

export interface BatchCrystallizationRequest {
  cooling_profile: CoolingProfile;
  initial_temp_c: number;
  final_temp_c: number;
  batch_time_min: number;
  initial_conc_kg_m3: number;
  crystal_density_kg_m3: number;
  shape_factor_kv: number;
  nucleation_kb: number;
  nucleation_order_b: number;
  growth_kg_m_s: number;
  growth_order_g: number;
  seed_mass_kg_m3: number;
  seed_size_m: number;
}

export interface CrystallizationTimePoint {
  time_min: number;
  temp_c: number;
  conc_kg_m3: number;
  solubility_kg_m3: number;
  supersaturation_sigma: number;
  mean_size_um: number;
}

export interface BatchCrystallizationResponse {
  cooling_profile: CoolingProfile;
  final_conc_kg_m3: number;
  final_solubility_kg_m3: number;
  crystal_yield_pct: number;
  mean_crystal_size_um: number;
  final_nuclei_count_per_m3: number;
  max_supersaturation_sigma: number;
  trajectory: CrystallizationTimePoint[];
}
