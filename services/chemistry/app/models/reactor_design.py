"""
Domain Models for CSTR / PFR Levenspiel Sizing and Non-Isothermal Energy Balance.
"""
from typing import List
from pydantic import BaseModel, Field


class ReactorPresetSpec(BaseModel):
    id: str
    name: str
    equation: str
    reaction_order: float
    a_preexp: float
    ea_kj_mol: float
    default_temp_k: float
    default_ca0_mol_l: float
    default_v0_l_s: float
    delta_h_rxn_kj_mol: float
    cp_mix_j_mol_k: float


class ReactorDesignRequest(BaseModel):
    preset_id: str = "rx-etoac-saponification"
    temperature_k: float = Field(318.15, ge=250.0, le=1200.0)
    ca0_mol_l: float = Field(1.2, gt=0.001, le=20.0)
    volumetric_flow_l_s: float = Field(0.25, gt=0.001, le=500.0)
    target_conversion: float = Field(0.85, ge=0.05, le=0.98)
    cstr_tanks_in_series: int = Field(2, ge=1, le=12)


class LevenspielPoint(BaseModel):
    conversion_x: float
    rate_mol_l_s: float
    fa0_over_rate_l: float


class ReactorDesignResponse(BaseModel):
    preset_id: str
    reaction_name: str
    equation: str
    reaction_order: float
    k_rate_constant: float
    fa0_mol_s: float
    cstr_single_volume_l: float
    pfr_volume_l: float
    cstr_to_pfr_volume_ratio: float
    cstr_series_total_volume_l: float
    cstr_space_time_s: float
    pfr_space_time_s: float
    damkohler_pfr: float
    adiabatic_outlet_temp_k: float
    levenspiel_curve: List[LevenspielPoint]
