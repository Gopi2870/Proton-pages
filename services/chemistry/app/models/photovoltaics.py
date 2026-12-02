"""
Domain Models for Semiconductor Photovoltaics, Shockley-Queisser Limit, and J-V Curves.
"""
from typing import List
from pydantic import BaseModel, Field


class PvMaterialSpec(BaseModel):
    id: str
    name: str
    formula: str
    bandgap_ev: float
    record_pce_pct: float
    ideality_n: float
    eqe_avg: float
    notes: str


class PvSimulationRequest(BaseModel):
    material_id: str = "pv-gaas"
    temperature_k: float = Field(298.15, ge=240.0, le=380.0)
    suns: float = Field(1.0, ge=0.1, le=10.0)
    bandgap_override_ev: float | None = Field(None, ge=0.5, le=3.2)


class JvPoint(BaseModel):
    voltage_v: float
    current_density_ma_cm2: float
    power_mw_cm2: float


class SqSweepPoint(BaseModel):
    bandgap_ev: float
    sq_limit_pct: float


class PvSimulationResponse(BaseModel):
    material: PvMaterialSpec
    bandgap_used_ev: float
    temperature_k: float
    suns: float
    jsc_ma_cm2: float
    voc_v: float
    fill_factor_pct: float
    pce_pct: float
    sq_theoretical_limit_pct: float
    jv_curve: List[JvPoint]
    sq_curve: List[SqSweepPoint]
