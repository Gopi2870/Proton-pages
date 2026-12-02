"""
Pydantic models for Polymer Molecular Weight Distributions & Flory-Huggins Thermodynamics.
"""
from typing import List
from pydantic import BaseModel, Field


class PolymerSystemSpec(BaseModel):
    id: str
    polymer: str
    solvent: str
    monomer_mass_g_mol: float
    chi_a: float
    chi_b_k: float
    theta_temp_k: float
    mark_houwink_k: float
    mark_houwink_a: float


class FloryHugginsRequest(BaseModel):
    system_id: str = Field("ps-cyclohexane", description="Polymer-solvent system ID")
    degree_of_polymerization: int = Field(1000, ge=10, le=50000)
    volume_fraction_polymer: float = Field(0.15, gt=0.01, lt=0.99)
    temperature_k: float = Field(310.0, ge=150.0, le=500.0)
    schultz_z: float = Field(2.0, ge=0.2, le=50.0, description="Schulz-Zimm breadth parameter (PDI = 1 + 1/z)")


class FloryCurvePoint(BaseModel):
    phi: float
    delta_g_mix_rt: float
    chi_spinodal: float


class FloryHugginsResponse(BaseModel):
    system: PolymerSystemSpec
    chi_parameter: float
    chi_critical: float
    miscible: bool
    delta_g_mix_rt: float
    mn_g_mol: float
    mw_g_mol: float
    pdi: float
    intrinsic_viscosity_ml_g: float
    phase_curve: List[FloryCurvePoint]
