export interface HeatExchangerRequest {
  flow_arrangement: 'counterflow' | 'parallelflow';
  t_hot_in_k: number;
  t_cold_in_k: number;
  c_hot_w_k: number;
  c_cold_w_k: number;
  u_w_m2k: number;
  area_m2: number;
}

export interface HeatExchangerResponse {
  flow_arrangement: string;
  q_duty_kw: number;
  t_hot_out_k: number;
  t_cold_out_k: number;
  lmtd_k: number;
  ntu: number;
  c_ratio: number;
  effectiveness: number;
}
