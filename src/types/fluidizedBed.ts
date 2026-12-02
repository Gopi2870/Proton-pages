export interface FluidizedBedRequest {
  particle_diameter_m: number;
  particle_density_kgm3: number;
  gas_density_kgm3: number;
  gas_viscosity_pas: number;
  void_fraction_mf: number;
  static_bed_height_m: number;
  superficial_velocity_ms: number;
}

export interface FluidizationCurvePoint {
  velocity_ms: number;
  pressure_drop_pa: number;
  regime: string;
}

export interface FluidizedBedResponse {
  archimedes_number: number;
  reynolds_mf: number;
  u_mf_ms: number;
  u_terminal_ms: number;
  operating_regime: string;
  expanded_bed_height_m: number;
  expanded_void_fraction: number;
  fluidized_pressure_drop_pa: number;
  curve: FluidizationCurvePoint[];
}
