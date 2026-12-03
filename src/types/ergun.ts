export interface ErgunRequest {
  bed_length_m: number;
  particle_diameter_mm: number;
  void_fraction: number;
  superficial_velocity_m_s: number;
  fluid_density_kg_m3: number;
  fluid_viscosity_pa_s: number;
}

export interface ErgunResponse {
  viscous_term_pa_m: number;
  inertial_term_pa_m: number;
  pressure_drop_pa: number;
  particle_reynolds: number;
  flow_regime: string;
}
