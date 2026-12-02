export type FlowMeterType = 'orifice' | 'venturi';

export interface FlowMeterRequest {
  meter_type: FlowMeterType;
  pipe_diameter_m: number;
  throat_diameter_m: number;
  pressure_drop_pa: number;
  fluid_density_kgm3: number;
}

export interface FlowMeterCurvePoint {
  pressure_drop_kpa: number;
  flow_l_s: number;
}

export interface FlowMeterResponse {
  meter_type: FlowMeterType;
  beta_ratio: number;
  discharge_coeff_cd: number;
  volumetric_flow_m3_s: number;
  volumetric_flow_l_s: number;
  permanent_loss_pct: number;
  curve: FlowMeterCurvePoint[];
}
