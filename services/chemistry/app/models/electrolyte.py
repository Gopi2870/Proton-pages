"""
Domain Models for Aqueous Electrolyte Activity, Debye-Huckel Ionic Strength, and Kohlrausch Conductivity.
"""
from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class AqueousIonSpec(BaseModel):
    id: str
    symbol: str
    name: str
    charge_z: int
    kielland_a_angstrom: float
    lambda0_s_cm2_mol: float
    diffusion_1e5_cm2_s: float


class ElectrolyteSaltSpec(BaseModel):
    id: str
    formula: str
    name: str
    cation_id: str
    nu_cation: int
    anion_id: str
    nu_anion: int
    is_strong: bool
    ka_weak: Optional[float]
    kohlrausch_slope: float


class SolutionSaltInput(BaseModel):
    salt_id: str = "salt-nacl"
    molarity_m: float = Field(0.05, gt=0.0, le=2.0)


class ElectrolyteAnalysisRequest(BaseModel):
    salts: List[SolutionSaltInput] = Field(
        default_factory=lambda: [SolutionSaltInput(salt_id="salt-nacl", molarity_m=0.05)],
        min_length=1,
        max_length=5,
    )
    temperature_k: float = Field(298.15, ge=273.15, le=373.15)
    model: Literal["limiting_dh", "extended_dh", "davies"] = "extended_dh"


class IonActivityResult(BaseModel):
    ion_id: str
    symbol: str
    charge_z: int
    concentration_m: float
    gamma: float
    activity_m: float


class ElectrolyteAnalysisResponse(BaseModel):
    temperature_k: float
    dielectric_constant_water: float
    debye_huckel_a: float
    debye_huckel_b: float
    ionic_strength_m: float
    model_used: str
    ions: List[IonActivityResult]
    mean_ionic_gamma_primary: float
    specific_conductivity_ms_cm: float
    molar_conductivity_curve: List[dict]
