export interface ToxicologySubstanceSpec {
  id: string;
  name: string;
  cas: string;
  formula: string;
  ghs_hazards: string[];
  nfpa_health: number;
  nfpa_flammability: number;
  nfpa_reactivity: number;
  tlv_twa_ppm: number;
  pel_twa_ppm: number;
  idlh_ppm: number;
  ld50_oral_rat_mg_kg: number;
  vapor_pressure_mmhg_25c: number;
}

export interface ExposureAssessmentRequest {
  substance_id: string;
  measured_concentration_ppm: number;
  exposure_hours: number;
}

export interface ExposureAssessmentResponse {
  substance: ToxicologySubstanceSpec;
  twa_8hr_ppm: number;
  tlv_ratio: number;
  idlh_ratio: number;
  saturated_vapor_ppm: number;
  vapor_hazard_ratio: number;
  risk_classification: string;
  control_recommendation: string;
}
