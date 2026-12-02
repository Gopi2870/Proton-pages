"""
Pydantic models for Chemical Process Safety & Toxicology Compendium.
"""
from typing import List
from pydantic import BaseModel, Field


class ToxicologySubstanceSpec(BaseModel):
    id: str
    name: str
    cas: str
    formula: str
    ghs_hazards: List[str]
    nfpa_health: int
    nfpa_flammability: int
    nfpa_reactivity: int
    tlv_twa_ppm: float
    pel_twa_ppm: float
    idlh_ppm: float
    ld50_oral_rat_mg_kg: float
    vapor_pressure_mmhg_25c: float


class ExposureAssessmentRequest(BaseModel):
    substance_id: str = Field("benzene", description="Substance identifier")
    measured_concentration_ppm: float = Field(2.5, ge=0.0, le=100000.0)
    exposure_hours: float = Field(8.0, gt=0.0, le=24.0)


class ExposureAssessmentResponse(BaseModel):
    substance: ToxicologySubstanceSpec
    twa_8hr_ppm: float
    tlv_ratio: float
    idlh_ratio: float
    saturated_vapor_ppm: float
    vapor_hazard_ratio: float
    risk_classification: str
    control_recommendation: str
