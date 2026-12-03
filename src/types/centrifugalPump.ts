export interface CentrifugalPumpRequest {
  base_flow_m3_h: number;
  base_head_m: number;
  base_speed_rpm: number;
  target_speed_rpm: number;
  fluid_density_kg_m3: number;
  pump_efficiency: number;
}

export interface CentrifugalPumpResponse {
  scaled_flow_m3_h: number;
  scaled_head_m: number;
  hydraulic_power_kw: number;
  brake_power_kw: number;
  speed_ratio: number;
}
