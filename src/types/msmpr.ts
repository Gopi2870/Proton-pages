export interface MsmprRequest {
  growth_rate_um_min: number;
  residence_time_min: number;
  nucleation_rate_num_m3_min: number;
  crystal_density_kg_m3: number;
  shape_factor_kv: number;
}

export interface MsmprResponse {
  dominant_crystal_size_um: number;
  mean_crystal_size_um: number;
  magma_density_kg_m3: number;
  nuclei_density_n0_num_m4: number;
}
