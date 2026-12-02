export interface PolymerSystemSpec {
  id: string;
  polymer: string;
  solvent: string;
  monomer_mass_g_mol: number;
  chi_a: number;
  chi_b_k: number;
  theta_temp_k: number;
  mark_houwink_k: number;
  mark_houwink_a: number;
}

export interface FloryHugginsRequest {
  system_id: string;
  degree_of_polymerization: number;
  volume_fraction_polymer: number;
  temperature_k: number;
  schultz_z: number;
}

export interface FloryCurvePoint {
  phi: number;
  delta_g_mix_rt: number;
  chi_spinodal: number;
}

export interface FloryHugginsResponse {
  system: PolymerSystemSpec;
  chi_parameter: number;
  chi_critical: number;
  miscible: boolean;
  delta_g_mix_rt: number;
  mn_g_mol: number;
  mw_g_mol: number;
  pdi: number;
  intrinsic_viscosity_ml_g: number;
  phase_curve: FloryCurvePoint[];
}
