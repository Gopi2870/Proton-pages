export interface AgitatorMixingRequest {
  impeller_diameter_m: number;
  impeller_speed_rpm: number;
  fluid_density_kgm3: number;
  fluid_viscosity_pas: number;
  tank_volume_m3: number;
}

export interface MixingCurvePoint {
  speed_rpm: number;
  reynolds_impeller: number;
  power_kw: number;
}

export interface AgitatorMixingResponse {
  reynolds_impeller: number;
  power_number_np: number;
  shaft_power_kw: number;
  power_per_volume_kw_m3: number;
  pumping_rate_m3_s: number;
  curve: MixingCurvePoint[];
}
