export interface BallMillRequest {
  bond_work_index_kwh_t: number;
  feed_p80_um: number;
  product_p80_um: number;
  throughput_tph: number;
  mill_efficiency: number;
}

export interface BallMillResponse {
  specific_energy_kwh_t: number;
  shaft_power_kw: number;
  motor_power_kw: number;
  reduction_ratio: number;
}
