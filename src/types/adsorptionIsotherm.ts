export interface AdsorptionRequest {
  model: 'langmuir' | 'freundlich' | 'bet';
  q_max_mg_g: number;
  k_l_bar_inv: number;
  k_f: number;
  n_freundlich: number;
  c_bet: number;
  v_mono_cm3_g: number;
  max_pressure_bar: number;
}

export interface AdsorptionPoint {
  pressure_or_rel_p: number;
  uptake: number;
}

export interface AdsorptionResponse {
  model: string;
  bet_surface_area_m2_g: number;
  half_saturation_pressure_bar: number;
  points: AdsorptionPoint[];
}
