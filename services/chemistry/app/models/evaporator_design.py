from typing import List
from pydantic import BaseModel, Field


class EvaporatorRequest(BaseModel):
    """Input parameters for Multiple-Effect Evaporator & BPE Lab."""

    feed_flow_kg_h: float = Field(default=10000.0, gt=50.0, le=500000.0)
    feed_solids_frac: float = Field(default=0.10, gt=0.01, lt=0.7)
    product_solids_frac: float = Field(default=0.50, gt=0.05, lt=0.9)
    num_effects: int = Field(default=3, ge=1, le=6)
    steam_temp_c: float = Field(default=135.0, gt=90.0, le=220.0)
    condenser_temp_c: float = Field(default=55.0, ge=25.0, le=95.0)
    overall_u_w_m2_k: float = Field(default=1800.0, gt=100.0, le=10000.0)


class EffectPoint(BaseModel):
    effect: int
    temp_c: float
    solids_frac: float
    evap_kg_h: float


class EvaporatorResponse(BaseModel):
    total_evaporation_kg_h: float
    product_flow_kg_h: float
    steam_consumption_kg_h: float
    steam_economy: float
    area_per_effect_m2: float
    effects: List[EffectPoint]
