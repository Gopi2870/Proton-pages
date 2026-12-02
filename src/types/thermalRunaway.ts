export interface ThermalRunawayRequest {
  coolant_temp_c: number;
  activation_energy_kj_mol: number;
  heat_of_reaction_kj_mol: number;
  pre_exp_factor_s_inv: number;
  reactant_conc_mol_m3: number;
  reactor_volume_m3: number;
  ua_w_k: number;
  fluid_cp_j_m3_k: number;
}

export interface SemenovCurvePoint {
  temp_c: number;
  heat_gen_kw: number;
  heat_rem_kw: number;
}

export interface ThermalRunawayResponse {
  semenov_number_psi: number;
  critical_semenov: number;
  runaway_risk: boolean;
  adiabatic_temp_rise_c: number;
  heat_gen_at_tc_kw: number;
  curve: SemenovCurvePoint[];
}
