export interface FlashComponentInput {
  name: string;
  z_feed: number;
  k_value: number;
}

export interface FlashDrumRequest {
  components: FlashComponentInput[];
  feed_flow_mol_s: number;
}

export interface FlashComponentResult {
  name: string;
  z_feed: number;
  k_value: number;
  x_liquid: number;
  y_vapor: number;
}

export interface FlashDrumResponse {
  vapor_fraction_v_f: number;
  vapor_flow_mol_s: number;
  liquid_flow_mol_s: number;
  phase_state: string;
  components: FlashComponentResult[];
}
