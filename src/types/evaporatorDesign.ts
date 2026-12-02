export interface EvaporatorRequest {
  feed_flow_kg_h: number;
  feed_solids_frac: number;
  product_solids_frac: number;
  num_effects: number;
  steam_temp_c: number;
  condenser_temp_c: number;
  overall_u_w_m2_k: number;
}

export interface EffectPoint {
  effect: number;
  temp_c: number;
  solids_frac: number;
  evap_kg_h: number;
}

export interface EvaporatorResponse {
  total_evaporation_kg_h: number;
  product_flow_kg_h: number;
  steam_consumption_kg_h: number;
  steam_economy: number;
  area_per_effect_m2: number;
  effects: EffectPoint[];
}
