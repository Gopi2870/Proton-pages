"""
Domain Models for Asymmetric Catalysis Eyring Selectivity, Kagan NLE, and Chiral HPLC.
"""
from typing import List
from pydantic import BaseModel, Field


class AsymmetricCatalystSpec(BaseModel):
    id: str
    name: str
    reaction_type: str
    catalyst_system: str
    substrate: str
    major_product: str
    delta_delta_g_kj_mol: float
    default_temp_k: float
    nle_behavior: str
    kagan_g_factor: float
    chiral_column: str
    t_major_min: float
    t_minor_min: float


class AsymmetricAnalysisRequest(BaseModel):
    catalyst_id: str = "cat-noyori-binap"
    temperature_k: float = Field(298.15, ge=175.0, le=420.0)
    catalyst_ee_pct: float = Field(100.0, ge=0.0, le=100.0)
    delta_delta_g_override_kj_mol: float | None = Field(None, ge=0.5, le=30.0)


class HplcPoint(BaseModel):
    time_min: float
    uv_signal_mau: float


class NlePoint(BaseModel):
    catalyst_ee_pct: float
    product_ee_pct: float
    linear_reference_pct: float


class AsymmetricAnalysisResponse(BaseModel):
    catalyst: AsymmetricCatalystSpec
    temperature_k: float
    delta_delta_g_used_kj_mol: float
    enantiomeric_ratio_max: float
    enantiomeric_excess_pct: float
    major_enantiomer_pct: float
    minor_enantiomer_pct: float
    hplc_resolution_rs: float
    hplc_chromatogram: List[HplcPoint]
    nle_curve: List[NlePoint]
