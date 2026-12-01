"""
Domain Models for Quantitative Physical Chemistry Reference Handbook & Redox Cell Pairing.
"""
from typing import List, Optional
from pydantic import BaseModel, Field


class PkaEntry(BaseModel):
    id: str
    acid_formula: str
    conjugate_base: str
    name: str
    pka: float
    category: str
    solvent: str


class RedoxHalfCellEntry(BaseModel):
    id: str
    half_reaction: str
    oxidant: str
    reductant: str
    electrons_n: int
    e0_volts: float


class ThermochemEntry(BaseModel):
    id: str
    formula: str
    name: str
    delta_hf_kj: float
    delta_gf_kj: float
    s0_j_mol_k: float
    cp_j_mol_k: float


class SolventEntry(BaseModel):
    id: str
    name: str
    formula: str
    bp_c: float
    dielectric: float
    uv_cutoff_nm: int
    nmr_1h_residual_ppm: float
    nmr_13c_ppm: str


class RedoxCellPairRequest(BaseModel):
    cathode_id: str = "redox-cu2-cu"
    anode_id: str = "redox-zn2"
    temperature_k: float = Field(298.15, ge=250.0, le=400.0)


class RedoxCellPairResponse(BaseModel):
    cathode: RedoxHalfCellEntry
    anode: RedoxHalfCellEntry
    balanced_electrons_n: int
    e0_cell_volts: float
    delta_g0_kj_mol: float
    spontaneous: bool
    cell_notation: str
