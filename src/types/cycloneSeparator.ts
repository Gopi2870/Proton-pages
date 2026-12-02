export interface CycloneSeparatorRequest {
  cyclone_diameter_m: number;
  inlet_velocity_ms: number;
  particle_density_kgm3: number;
  gas_density_kgm3: number;
  gas_viscosity_pas: number;
  effective_turns_ne: number;
  target_particle_um: number;
}

export interface GradeEfficiencyPoint {
  particle_um: number;
  efficiency_pct: number;
}

export interface CycloneSeparatorResponse {
  cut_diameter_um: number;
  target_efficiency_pct: number;
  pressure_drop_pa: number;
  inlet_width_m: number;
  inlet_height_m: number;
  grade_curve: GradeEfficiencyPoint[];
}
