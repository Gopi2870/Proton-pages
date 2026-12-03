export interface FlareStackRequest {
  gas_mass_flow_kg_s: number;
  gas_lhv_kj_kg: number;
  radiant_fraction_f: number;
  transmissivity_tau: number;
  distance_from_flame_m: number;
}

export interface FlareStackResponse {
  heat_release_mw: number;
  heat_flux_kw_m2: number;
  safe_for_continuous_work: boolean;
  api521_limit_kw_m2: number;
}
