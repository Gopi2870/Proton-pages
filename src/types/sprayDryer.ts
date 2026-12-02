export interface SprayDryerRequest {
  inlet_air_temp_c: number;
  outlet_air_temp_c: number;
  feed_rate_kg_h: number;
  feed_solids_frac: number;
  droplet_diameter_um: number;
}

export interface SprayDryerResponse {
  evaporation_rate_kg_h: number;
  powder_rate_kg_h: number;
  thermal_efficiency_pct: number;
  droplet_evap_time_s: number;
  required_air_flow_kg_h: number;
}
