from typing import List
from pydantic import BaseModel, Field


class LiquidExtractionRequest(BaseModel):
    """Input parameters for Counter-Current Liquid-Liquid Extraction (Kremser Cascade)."""

    feed_flow_kg_s: float = Field(default=2.0, gt=0.01, le=500.0)
    solvent_flow_kg_s: float = Field(default=1.5, gt=0.01, le=500.0)
    distribution_coeff_m: float = Field(default=2.2, gt=0.01, le=100.0)
    feed_solute_mass_frac: float = Field(default=0.12, gt=0.001, lt=0.95)
    solvent_inlet_mass_frac: float = Field(default=0.0, ge=0.0, lt=0.5)
    num_stages: int = Field(default=6, ge=1, le=30)


class ExtractionStagePoint(BaseModel):
    stage: int
    raffinate_x: float
    extract_y: float


class LiquidExtractionResponse(BaseModel):
    extraction_factor_e: float
    fraction_unextracted: float
    solute_recovery_pct: float
    final_raffinate_x: float
    final_extract_y: float
    stage_profile: List[ExtractionStagePoint]
