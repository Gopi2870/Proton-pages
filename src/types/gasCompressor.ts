export interface GasCompressorRequest {
  suction_pressure_bar: number;
  discharge_pressure_bar: number;
  suction_temp_c: number;
  heat_capacity_ratio_k: number;
  molar_flow_mol_s: number;
  isentropic_efficiency: number;
  num_stages: number;
}

export interface CompressorStagePoint {
  stage: number;
  inlet_p_bar: number;
  outlet_p_bar: number;
  outlet_temp_c: number;
  stage_power_kw: number;
}

export interface GasCompressorResponse {
  compression_ratio_total: number;
  stage_ratio: number;
  single_stage_power_kw: number;
  multistage_power_kw: number;
  power_savings_pct: number;
  discharge_temp_c: number;
  stages: CompressorStagePoint[];
}
