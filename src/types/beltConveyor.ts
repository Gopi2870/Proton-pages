export interface BeltConveyorRequest {
  mass_flow_tph: number;
  conveyor_length_m: number;
  lift_height_m: number;
  belt_speed_m_s: number;
  friction_factor_f: number;
  drive_efficiency: number;
}

export interface BeltConveyorResponse {
  horizontal_power_kw: number;
  lift_power_kw: number;
  total_shaft_power_kw: number;
  motor_power_kw: number;
  effective_belt_tension_kn: number;
}
