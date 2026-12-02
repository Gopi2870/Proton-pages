export type TuningRule = 'imc' | 'ziegler_nichols' | 'manual';

export interface ProcessControlRequest {
  tuning_rule: TuningRule;
  process_gain_kp: number;
  time_constant_tau_s: number;
  dead_time_theta_s: number;
  setpoint_step: number;
  sim_duration_s: number;
  manual_kc: number;
  manual_tau_i_s: number;
  manual_tau_d_s: number;
}

export interface ProcessControlTimePoint {
  time_s: number;
  setpoint: number;
  process_variable: number;
  controller_output: number;
}

export interface ProcessControlResponse {
  tuning_rule: TuningRule;
  kc: number;
  tau_i_s: number;
  tau_d_s: number;
  overshoot_pct: number;
  settling_time_s: number;
  iae: number;
  itae: number;
  trajectory: ProcessControlTimePoint[];
}
