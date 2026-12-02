export interface GasAbsorptionRequest {
  gas_flow_mol_s: number;
  liquid_flow_mol_s: number;
  henry_slope_m: number;
  inlet_gas_mole_frac: number;
  target_removal_pct: number;
  htu_og_m: number;
}

export interface AbsorptionProfilePoint {
  height_frac: number;
  gas_mole_frac: number;
  liquid_mole_frac: number;
}

export interface GasAbsorptionResponse {
  absorption_factor_a: number;
  outlet_gas_mole_frac: number;
  outlet_liquid_mole_frac: number;
  ntu_og: number;
  packing_height_m: number;
  profile: AbsorptionProfilePoint[];
}
