export interface FlotationRequest {
  rate_constant_min_inv: number;
  residence_time_min: number;
  num_cells_in_series: number;
  max_recovery_fraction: number;
  feed_grade_pct: number;
}

export interface FlotationResponse {
  bank_recovery_fraction: number;
  single_cell_recovery: number;
  tailings_grade_pct: number;
  enrichment_ratio: number;
}
