export interface OrificeMeterRequest {
  pipe_diameter_mm: number;
  orifice_diameter_mm: number;
  differential_pressure_kpa: number;
  fluid_density_kg_m3: number;
  discharge_coeff: number;
}

export interface OrificeMeterResponse {
  beta_ratio: number;
  volumetric_flow_m3_h: number;
  mass_flow_kg_s: number;
  orifice_velocity_m_s: number;
  permanent_head_loss_kpa: number;
}
