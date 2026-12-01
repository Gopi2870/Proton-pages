"""
Domain Models for Chemical Hazard Classification, NFPA-704 Ratings, GHS Pictograms,
and Reagent Incompatibility Auditing.
"""
from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field


class CompatibilityGroup(str, Enum):
    OXIDIZER = "oxidizer"
    REDUCING_AGENT = "reducing_agent"
    STRONG_ACID = "strong_acid"
    STRONG_BASE = "strong_base"
    FLAMMABLE_SOLVENT = "flammable_solvent"
    HALOGENATED_SOLVENT = "halogenated_solvent"
    WATER_REACTIVE = "water_reactive"
    TOXIC_ANION_SALT = "toxic_anion_salt"
    HYPOCHLORITE = "hypochlorite"
    AMINE_AMMONIA = "amine_ammonia"
    PEROXIDE_FORMER = "peroxide_former"
    AQUEOUS_NEUTRAL = "aqueous_neutral"


class HazardSeverity(str, Enum):
    LOW = "LOW"
    MODERATE = "MODERATE"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class NfpaDiamond(BaseModel):
    health: int = Field(..., ge=0, le=4)
    flammability: int = Field(..., ge=0, le=4)
    instability: int = Field(..., ge=0, le=4)
    special: Optional[str] = Field(None, description="W (water reactive), OX (oxidizer), COR (corrosive), SA (simple asphyxiant)")


class ReagentSafetyProfile(BaseModel):
    id: str
    name: str
    formula: str
    cas_number: str
    compatibility_group: CompatibilityGroup
    ghs_pictograms: List[str]
    signal_word: str
    nfpa: NfpaDiamond
    flash_point_c: Optional[float] = None
    storage_cabinet: str
    ppe_required: List[str]
    engineering_controls: str
    spill_protocol: str
    peroxide_former: bool = False
    water_reactive: bool = False


class HazardInteractionWarning(BaseModel):
    reagent_a: str
    reagent_b: str
    severity: HazardSeverity
    reaction_class: str
    toxic_byproducts: List[str]
    mechanism_summary: str
    mitigation: str


class StorageSegregationGroup(BaseModel):
    cabinet: str
    reagent_names: List[str]


class SafetyCompatibilityRequest(BaseModel):
    reagent_ids: List[str] = Field(..., min_length=1, max_length=12)
    ambient_temp_c: float = Field(22.0, ge=-80.0, le=150.0)
    scale_ml: float = Field(50.0, gt=0.0, le=50000.0)


class SafetyCompatibilityResponse(BaseModel):
    selected_reagents: List[ReagentSafetyProfile]
    overall_risk_level: HazardSeverity
    safe_to_mix_on_bench: bool
    warnings: List[HazardInteractionWarning]
    required_ppe: List[str]
    ventilation_requirement: str
    storage_segregation: List[StorageSegregationGroup]
    safety_disclaimer: str
