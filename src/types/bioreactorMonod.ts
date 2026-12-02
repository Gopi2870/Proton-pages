export interface BioreactorMonodRequest {
  mu_max_h_inv: number;
  ks_g_l: number;
  yield_yxs: number;
  feed_substrate_s0_g_l: number;
  dilution_rate_h_inv: number;
}

export interface ChemostatCurvePoint {
  dilution_rate: number;
  biomass_x_g_l: number;
  substrate_s_g_l: number;
  productivity_g_l_h: number;
}

export interface BioreactorMonodResponse {
  d_critical_h_inv: number;
  d_optimal_h_inv: number;
  washout: boolean;
  steady_substrate_g_l: number;
  steady_biomass_g_l: number;
  biomass_productivity_g_l_h: number;
  curve: ChemostatCurvePoint[];
}
