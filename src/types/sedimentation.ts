export interface SedimentationRequest {
  feed_flow_m3_h: number;
  feed_conc_kg_m3: number;
  underflow_conc_kg_m3: number;
  stokes_velocity_m_h: number;
  richardson_zaki_n: number;
  solid_density_kg_m3: number;
}

export interface FluxCurvePoint {
  conc_kg_m3: number;
  settling_vel_m_h: number;
  solid_flux_kg_m2_h: number;
}

export interface SedimentationResponse {
  required_thickener_area_m2: number;
  thickener_diameter_m: number;
  limiting_flux_kg_m2_h: number;
  overflow_rate_m3_h: number;
  underflow_rate_m3_h: number;
  curve: FluxCurvePoint[];
}
