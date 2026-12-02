export interface EisSimulationRequest {
  rs_ohm: number;
  rct_ohm: number;
  cdl_uf: number;
  warburg_sigma: number;
  freq_min_hz: number;
  freq_max_hz: number;
}

export interface EisFrequencyPoint {
  frequency_hz: number;
  z_real_ohm: number;
  z_imag_neg_ohm: number;
  z_mag_ohm: number;
  phase_deg: number;
}

export interface EisSimulationResponse {
  characteristic_freq_hz: number;
  semicircle_peak_neg_z_imag_ohm: number;
  low_freq_z_real_ohm: number;
  points: EisFrequencyPoint[];
}
