export interface TrayDryerRequest {
  dry_solid_mass_kg: number;
  drying_area_m2: number;
  initial_moisture_x0: number;
  critical_moisture_xc: number;
  equilibrium_moisture_xstar: number;
  final_moisture_xf: number;
  constant_rate_nc_kg_m2_h: number;
}

export interface DryingCurvePoint {
  time_h: number;
  moisture_x: number;
  drying_rate_kg_m2_h: number;
}

export interface TrayDryerResponse {
  constant_rate_time_h: number;
  falling_rate_time_h: number;
  total_drying_time_h: number;
  water_removed_kg: number;
  curve: DryingCurvePoint[];
}
