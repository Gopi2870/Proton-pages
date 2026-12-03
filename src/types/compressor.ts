export interface CompressorRequest {
  suction_pressure_bar: number;
  discharge_pressure_bar: number;
  suction_temp_c: number;
  molar_flow_kmol_h: number;
  gamma_cp_cv: number;
  isentropic_efficiency: number;
}

export interface CompressorResponse {
  compression_ratio: number;
  isentropic_outlet_temp_c: number;
  actual_outlet_temp_c: number;
  shaft_power_kw: number;
}
