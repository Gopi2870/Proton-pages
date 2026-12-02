export interface XrdCrystalSpec {
  id: string;
  name: string;
  formula: string;
  lattice_type: string;
  space_group: string;
  a_angstrom: number;
  notes: string;
}

export interface XrdSimulationRequest {
  crystal_id: string;
  wavelength_angstrom: number;
  crystallite_size_nm: number;
}

export interface XrdPeakPoint {
  h: number;
  k: number;
  l: number;
  d_spacing_angstrom: number;
  two_theta_deg: number;
  fwhm_deg: number;
  relative_intensity: number;
}

export interface XrdSimulationResponse {
  crystal: XrdCrystalSpec;
  wavelength_angstrom: number;
  crystallite_size_nm: number;
  peaks: XrdPeakPoint[];
}
