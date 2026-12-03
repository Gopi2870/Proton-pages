export interface HydrocycloneRequest {
  cyclone_diameter_m: number;
  inlet_pressure_kpa: number;
  feed_solids_vol_pct: number;
  particle_density_kg_m3: number;
  liquid_density_kg_m3: number;
  particle_diameter_um: number;
}

export interface HydrocycloneResponse {
  cut_size_d50c_um: number;
  underflow_partition_efficiency: number;
  volumetric_throughput_m3_h: number;
  sharpness_parameter_m: number;
}
