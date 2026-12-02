export interface CentrifugeRequest {
  bowl_radius_m: number;
  liquid_inner_radius_m: number;
  bowl_length_m: number;
  speed_rpm: number;
  particle_density_kgm3: number;
  fluid_density_kgm3: number;
  fluid_viscosity_pas: number;
  feed_flow_l_min: number;
}

export interface CentrifugeCurvePoint {
  speed_rpm: number;
  sigma_m2: number;
  cut_size_um: number;
}

export interface CentrifugeResponse {
  angular_velocity_rad_s: number;
  relative_centrifugal_force_g: number;
  sigma_factor_m2: number;
  cut_diameter_um: number;
  throughput_m3_h: number;
  curve: CentrifugeCurvePoint[];
}
