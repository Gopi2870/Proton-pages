export interface ScrubberRequest {
  throat_velocity_m_s: number;
  liquid_to_gas_ratio_l_m3: number;
  particle_diameter_um: number;
  particle_density_kg_m3: number;
  gas_viscosity_pa_s: number;
}

export interface ScrubberResponse {
  pressure_drop_kpa: number;
  collection_efficiency: number;
  outlet_penetration_pct: number;
  sauter_droplet_um: number;
}
