export type JtGas = 'nitrogen' | 'methane' | 'carbon_dioxide' | 'helium';

export interface JouleThomsonRequest {
  gas: JtGas;
  inlet_temp_c: number;
  inlet_pressure_bar: number;
  outlet_pressure_bar: number;
}

export interface JouleThomsonResponse {
  gas: JtGas;
  mu_jt_k_bar: number;
  inversion_temp_c: number;
  outlet_temp_c: number;
  temp_change_c: number;
  effect: string;
}
