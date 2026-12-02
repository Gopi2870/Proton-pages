export interface LeachingRequest {
  particle_radius_mm: number;
  effective_diffusivity_m2_s: number;
  reactant_conc_mol_m3: number;
  solid_density_mol_m3: number;
  stoich_coeff_b: number;
  reaction_time_min: number;
}

export interface LeachingResponse {
  tau_complete_min: number;
  conversion_fraction: number;
  unreacted_core_radius_mm: number;
  ash_layer_thickness_mm: number;
}
