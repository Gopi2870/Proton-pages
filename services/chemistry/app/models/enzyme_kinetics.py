"""
Domain Models for Enzyme Kinetics, Inhibition Mechanisms, Lineweaver-Burk, and RK4 Progress Curves.
"""
from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class EnzymePresetSpec(BaseModel):
    id: str
    name: str
    ec_number: str
    reaction: str
    substrate_name: str
    kcat_per_s: float
    km_mm: float
    hill_n: float
    ksi_mm: Optional[float]
    default_enzyme_nm: float
    default_ki_mm: float
    notes: str


class EnzymeKineticsRequest(BaseModel):
    enzyme_id: str = "enz-chymotrypsin"
    enzyme_conc_nm: float = Field(250.0, gt=0.001, le=5000.0)
    max_substrate_mm: float = Field(1.0, gt=0.01, le=200.0)
    inhibitor_mode: Literal["none", "competitive", "uncompetitive", "noncompetitive"] = "none"
    inhibitor_conc_mm: float = Field(0.0, ge=0.0, le=50.0)
    k_ic_mm: float = Field(0.05, gt=1e-4, le=50.0)
    k_iu_mm: float = Field(0.08, gt=1e-4, le=50.0)


class SaturationPoint(BaseModel):
    substrate_mm: float
    velocity_um_s: float
    uninhibited_um_s: float
    inv_substrate_mm: Optional[float] = None
    inv_velocity: Optional[float] = None


class ProgressPoint(BaseModel):
    time_s: float
    substrate_mm: float
    product_mm: float


class EnzymeKineticsResponse(BaseModel):
    enzyme: EnzymePresetSpec
    inhibitor_mode: str
    vmax_true_um_s: float
    vmax_apparent_um_s: float
    km_apparent_mm: float
    catalytic_efficiency_m_inv_s: float
    lineweaver_slope: Optional[float]
    lineweaver_y_intercept: float
    saturation_curve: List[SaturationPoint]
    progress_curve: List[ProgressPoint]
