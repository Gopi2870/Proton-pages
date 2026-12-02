export interface BatchDistillationRequest {
  initial_charge_mol: number;
  initial_mole_fraction: number;
  final_mole_fraction: number;
  relative_volatility: number;
}

export interface BatchDistillationResponse {
  residue_moles: number;
  distillate_moles: number;
  avg_distillate_mole_fraction: number;
  recovery_fraction: number;
  vapor_mole_fraction_final: number;
}
