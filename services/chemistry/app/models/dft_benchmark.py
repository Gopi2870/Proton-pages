"""
Pydantic models for DFT Functional & Basis Set Benchmark Engine.
"""
from typing import List, Literal
from pydantic import BaseModel, Field


class DftFunctionalSpec(BaseModel):
    id: str
    name: str
    rung: str
    hf_exchange_pct: float
    dispersion: str
    mae_thermochem_kcal: float
    mae_barriers_kcal: float
    mae_nci_kcal: float
    cost_factor: float
    notes: str


class BasisSetSpec(BaseModel):
    id: str
    name: str
    zeta: str
    polarization: str
    diffuse: bool
    bsse_penalty_kcal: float
    cost_multiplier: float


class DftBenchmarkRequest(BaseModel):
    functional_id: str = Field("wb97xd", description="DFT functional identifier")
    basis_set_id: str = Field("def2-tzvp", description="Basis set identifier")
    target_property: Literal["thermochemistry", "barriers", "noncovalent"] = "thermochemistry"
    heavy_atom_count: int = Field(12, ge=2, le=120)
    include_dispersion: bool = True


class DftBenchmarkPoint(BaseModel):
    functional_id: str
    functional_name: str
    rung: str
    effective_mae_kcal: float
    relative_cost: float


class DftBenchmarkResponse(BaseModel):
    functional: DftFunctionalSpec
    basis_set: BasisSetSpec
    target_property: str
    base_mae_kcal: float
    bsse_contribution_kcal: float
    dispersion_adjustment_kcal: float
    predicted_mae_kcal: float
    relative_compute_cost: float
    accuracy_tier: str
    recommendation: str
    ladder_comparison: List[DftBenchmarkPoint]
