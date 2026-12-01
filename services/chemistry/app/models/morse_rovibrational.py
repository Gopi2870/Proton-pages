"""
Domain Models for Morse Anharmonic Vibrations, Birge-Sponer Dissociation, and P/R Rovibrational IR.
"""
from typing import List
from pydantic import BaseModel, Field


class DiatomicSpec(BaseModel):
    id: str
    formula: str
    name: str
    mu_amu: float
    re_angstrom: float
    omega_e_cm1: float
    omega_e_xe_cm1: float
    be_cm1: float
    alpha_e_cm1: float
    ir_active: bool


class MorseRovibrationalRequest(BaseModel):
    molecule_id: str = "mol-hcl-35"
    temperature_k: float = Field(298.15, ge=50.0, le=2500.0)
    v_upper: int = Field(1, ge=1, le=3)
    j_max: int = Field(14, ge=4, le=28)


class VibrationalLevel(BaseModel):
    v: int
    energy_cm1: float
    delta_g_next_cm1: float


class RovibLine(BaseModel):
    branch: str
    label: str
    j_lower: int
    wavenumber_cm1: float
    relative_intensity: float


class MorseRovibrationalResponse(BaseModel):
    molecule: DiatomicSpec
    temperature_k: float
    v_upper: int
    zero_point_energy_cm1: float
    fundamental_nu0_cm1: float
    overtone_transition_cm1: float
    dissociation_de_cm1: float
    dissociation_d0_kj_mol: float
    morse_beta_inv_angstrom: float
    j_most_populated: int
    vibrational_levels: List[VibrationalLevel]
    rovibrational_lines: List[RovibLine]
