export interface CycloneRequest {
  inlet_velocity_m_s: number;
  inlet_width_m: number;
  effective_turns: number;
  particle_density_kg_m3: number;
  gas_density_kg_m3: number;
  gas_viscosity_pa_s: number;
  particle_diameter_um: number;
}

export interface CycloneResponse {
  cut_size_d50_um: number;
  collection_efficiency: number;
  pressure_drop_pa: number;
}
