"""
Domain Models for Green Chemistry Metrics (Atom Economy, E-Factor, PMI, RME) & Solvent Selection.
"""
from typing import List, Optional
from pydantic import BaseModel, Field


class GreenSolventProfile(BaseModel):
    id: str
    name: str
    formula: str
    bp_c: float
    safety_score: int
    health_score: int
    env_score: int
    tier: str
    greener_replacement: str


class GreenProcessBenchmark(BaseModel):
    id: str
    name: str
    product_mass_kg: float
    reactants_mass_kg: float
    stoich_reactants_mw_sum: float
    product_mw: float
    solvent_id: str
    solvent_mass_kg: float
    solvent_recovery_fraction: float
    aqueous_waste_kg: float


class GreenMetricsRequest(BaseModel):
    product_mass_kg: float = Field(1.0, gt=0.01, le=10000.0)
    reactants_mass_kg: float = Field(1.4, gt=0.01, le=50000.0)
    stoich_reactants_mw_sum: float = Field(266.3, gt=10.0, le=5000.0)
    product_mw: float = Field(206.28, gt=10.0, le=5000.0)
    solvent_id: str = "solv-etoac"
    solvent_mass_kg: float = Field(6.0, ge=0.0, le=500000.0)
    solvent_recovery_fraction: float = Field(0.75, ge=0.0, le=0.98)
    aqueous_waste_kg: float = Field(2.0, ge=0.0, le=500000.0)


class GreenMetricsResponse(BaseModel):
    solvent: GreenSolventProfile
    atom_economy_pct: float
    reaction_mass_efficiency_pct: float
    e_factor_net: float
    e_factor_no_recovery: float
    process_mass_intensity_pmi: float
    unrecovered_solvent_kg: float
    industry_sector_benchmark: str
    sustainability_rating: str
    recommendations: List[str]
