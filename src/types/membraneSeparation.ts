export type MembraneMode = 'gas_permeation' | 'reverse_osmosis';

export interface MembraneSeparationRequest {
  mode: MembraneMode;
  feed_pressure_bar: number;
  permeate_pressure_bar: number;
  feed_mole_fraction_a: number;
  permeance_a_gpu: number;
  permeance_b_gpu: number;
  stage_cut_theta: number;
  feed_flow_mol_s: number;
  ro_feed_conc_kg_m3: number;
  ro_temp_c: number;
  ro_applied_pressure_bar: number;
  ro_water_permeability_lmh_bar: number;
  ro_salt_permeability_lmh: number;
}

export interface StageCutCurvePoint {
  stage_cut: number;
  permeate_purity_a: number;
  retentate_purity_a: number;
}

export interface MembraneSeparationResponse {
  mode: MembraneMode;
  selectivity_alpha: number;
  permeate_purity_a: number;
  retentate_purity_a: number;
  required_area_m2: number;
  osmotic_pressure_bar: number;
  water_flux_lmh: number;
  salt_rejection_pct: number;
  curve: StageCutCurvePoint[];
}
