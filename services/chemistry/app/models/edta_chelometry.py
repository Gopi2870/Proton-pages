"""
Domain Models for Complexometric EDTA Chelometry & Conditional Stability Titration Curves.
"""
from typing import List
from pydantic import BaseModel, Field


class MetalEdtaSpec(BaseModel):
    id: str
    metal_ion: str
    name: str
    charge: int
    log_kf: float
    recommended_ph: float
    indicator: str
    notes: str


class EdtaTitrationRequest(BaseModel):
    metal_id: str = "edta-ca2"
    ph: float = Field(10.0, ge=0.5, le=13.5)
    metal_conc_m: float = Field(0.01, gt=1e-4, le=0.2)
    analyte_volume_ml: float = Field(50.0, gt=5.0, le=250.0)
    edta_titrant_m: float = Field(0.01, gt=1e-4, le=0.5)


class EdtaCurvePoint(BaseModel):
    volume_edta_ml: float
    pm_value: float
    free_metal_m: float


class EdtaTitrationResponse(BaseModel):
    metal: MetalEdtaSpec
    ph: float
    alpha_y4_fraction: float
    log_kf_conditional: float
    kf_conditional: float
    equivalence_volume_ml: float
    pm_at_equivalence: float
    quantitative_endpoint_feasible: bool
    minimum_ph_estimate: float
    titration_curve: List[EdtaCurvePoint]
