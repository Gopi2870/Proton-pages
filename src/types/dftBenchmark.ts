export interface DftFunctionalSpec {
  id: string;
  name: string;
  rung: string;
  hf_exchange_pct: number;
  dispersion: string;
  mae_thermochem_kcal: number;
  mae_barriers_kcal: number;
  mae_nci_kcal: number;
  cost_factor: number;
  notes: string;
}

export interface BasisSetSpec {
  id: string;
  name: string;
  zeta: string;
  polarization: string;
  diffuse: boolean;
  bsse_penalty_kcal: number;
  cost_multiplier: number;
}

export interface DftBenchmarkRequest {
  functional_id: string;
  basis_set_id: string;
  target_property: 'thermochemistry' | 'barriers' | 'noncovalent';
  heavy_atom_count: number;
  include_dispersion: boolean;
}

export interface DftBenchmarkPoint {
  functional_id: string;
  functional_name: string;
  rung: string;
  effective_mae_kcal: number;
  relative_cost: number;
}

export interface DftBenchmarkResponse {
  functional: DftFunctionalSpec;
  basis_set: BasisSetSpec;
  target_property: string;
  base_mae_kcal: number;
  bsse_contribution_kcal: number;
  dispersion_adjustment_kcal: number;
  predicted_mae_kcal: number;
  relative_compute_cost: number;
  accuracy_tier: string;
  recommendation: string;
  ladder_comparison: DftBenchmarkPoint[];
}
