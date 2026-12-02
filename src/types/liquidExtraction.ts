export interface LiquidExtractionRequest {
  feed_flow_kg_s: number;
  solvent_flow_kg_s: number;
  distribution_coeff_m: number;
  feed_solute_mass_frac: number;
  solvent_inlet_mass_frac: number;
  num_stages: number;
}

export interface ExtractionStagePoint {
  stage: number;
  raffinate_x: number;
  extract_y: number;
}

export interface LiquidExtractionResponse {
  extraction_factor_e: number;
  fraction_unextracted: number;
  solute_recovery_pct: number;
  final_raffinate_x: number;
  final_extract_y: number;
  stage_profile: ExtractionStagePoint[];
}
