export interface NpshRequest {
  suction_pressure_kpa: number;
  vapor_pressure_kpa: number;
  static_suction_head_m: number;
  suction_friction_loss_m: number;
  fluid_density_kg_m3: number;
  npsh_required_m: number;
}

export interface NpshResponse {
  npsh_available_m: number;
  cavitation_margin_m: number;
  is_cavitating: boolean;
  safety_ratio: number;
}
