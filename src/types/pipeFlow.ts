export interface PipeFlowRequest {
  pipe_diameter_m: number;
  pipe_length_m: number;
  roughness_m: number;
  volumetric_flow_m3_s: number;
  fluid_density_kgm3: number;
  fluid_viscosity_pas: number;
  pump_efficiency: number;
}

export interface PipeFlowCurvePoint {
  flow_m3_s: number;
  head_loss_m: number;
  pump_power_kw: number;
}

export interface PipeFlowResponse {
  velocity_ms: number;
  reynolds_number: number;
  flow_regime: string;
  friction_factor_f: number;
  pressure_drop_pa: number;
  head_loss_m: number;
  pump_power_kw: number;
  curve: PipeFlowCurvePoint[];
}
