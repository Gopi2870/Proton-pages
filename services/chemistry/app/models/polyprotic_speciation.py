"""
Domain Models for Polyprotic Acid-Base Alpha Speciation & Van Slyke Buffer Capacity.
"""
from typing import Dict, List, Optional
from pydantic import BaseModel, Field


class PolyproticSystemSpec(BaseModel):
    id: str
    name: str
    formula: str
    pka_values: List[float]
    species_labels: List[str]
    is_amino_acid: bool
    neutral_species_index: Optional[int]
    notes: str


class PolyproticAnalysisRequest(BaseModel):
    system_id: str = "poly-phosphoric"
    total_conc_m: float = Field(0.10, gt=0.001, le=2.0)
    target_ph: float = Field(7.21, ge=0.0, le=14.0)


class SpeciationCurvePoint(BaseModel):
    ph: float
    fractions: List[float]
    buffer_capacity_beta: float


class PolyproticAnalysisResponse(BaseModel):
    system: PolyproticSystemSpec
    total_conc_m: float
    target_ph: float
    fractions_at_ph: Dict[str, float]
    dominant_species: str
    buffer_capacity_at_ph: float
    max_buffer_capacity: float
    isoelectric_point_pi: Optional[float]
    curve: List[SpeciationCurvePoint]
