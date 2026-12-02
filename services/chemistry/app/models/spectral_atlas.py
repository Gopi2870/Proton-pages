"""
Domain Models for Multi-Technique NMR, FTIR, UV-Vis & EI-MS Spectral Atlas Matcher.
"""
from typing import List, Optional
from pydantic import BaseModel, Field


class SpectralMotifSpec(BaseModel):
    id: str
    functional_group: str
    category: str
    ir_min_cm1: float
    ir_max_cm1: float
    ir_secondary_cm1: str
    nmr_1h_min_ppm: float
    nmr_1h_max_ppm: float
    nmr_13c_min_ppm: float
    nmr_13c_max_ppm: float
    ms_diagnostic_ions: List[int]
    ms_neutral_losses: List[str]
    uv_lambda_max_nm: int
    diagnostic_notes: str


class SpectralDiagnosisRequest(BaseModel):
    observed_ir_cm1: Optional[float] = Field(None, ge=400.0, le=4000.0)
    observed_1h_ppm: Optional[float] = Field(None, ge=-1.0, le=15.0)
    observed_13c_ppm: Optional[float] = Field(None, ge=0.0, le=230.0)
    observed_ms_ion: Optional[int] = Field(None, ge=12, le=500)


class SpectralCandidateMatch(BaseModel):
    motif: SpectralMotifSpec
    confidence_score: float
    matched_signals: List[str]


class SpectralDiagnosisResponse(BaseModel):
    query: SpectralDiagnosisRequest
    total_candidates: int
    matches: List[SpectralCandidateMatch]
