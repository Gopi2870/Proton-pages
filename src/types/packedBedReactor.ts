export type PelletGeometry = 'sphere' | 'slab' | 'cylinder';

export interface PackedBedRequest {
  geometry: PelletGeometry;
  rate_constant_k: number;
  effective_diffusivity_de: number;
  pellet_radius_m: number;
  bed_void_fraction: number;
  superficial_velocity_ms: number;
  fluid_density_kgm3: number;
  fluid_viscosity_pas: number;
  bed_length_m: number;
  inlet_pressure_pa: number;
  observed_rate_mol_m3_s: number;
  bulk_concentration_mol_m3: number;
}

export interface EffectivenessCurvePoint {
  thiele_modulus: number;
  effectiveness_factor: number;
}

export interface AxialProfilePoint {
  position_m: number;
  pressure_ratio_y: number;
  conversion_x: number;
}

export interface PackedBedResponse {
  geometry: PelletGeometry;
  thiele_modulus: number;
  effectiveness_factor: number;
  weisz_prater_cwp: number;
  regime: string;
  ergun_dp_dl_pa_m: number;
  total_pressure_drop_pa: number;
  outlet_pressure_pa: number;
  outlet_conversion: number;
  effectiveness_curve: EffectivenessCurvePoint[];
  axial_profile: AxialProfilePoint[];
}
