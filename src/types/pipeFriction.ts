export interface PipeFrictionRequest {
  pipe_diameter_mm: number;
  pipe_length_m: number;
  roughness_mm: number;
  velocity_m_s: number;
  fluid_density_kg_m3: number;
  fluid_viscosity_pa_s: number;
}

export interface PipeFrictionResponse {
  reynolds_number: number;
  darcy_friction_factor: number;
  pressure_drop_kpa: number;
  head_loss_m: number;
  flow_regime: string;
}
