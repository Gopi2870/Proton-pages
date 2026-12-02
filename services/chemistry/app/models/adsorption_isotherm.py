"""
Pydantic models for Adsorption Isotherms (Langmuir, Freundlich & BET Surface Area).
"""
from typing import List, Literal
from pydantic import BaseModel, Field


class AdsorptionRequest(BaseModel):
    model: Literal["langmuir", "freundlich", "bet"] = "langmuir"
    q_max_mg_g: float = Field(120.0, gt=1.0, le=2000.0, description="Monolayer capacity q_max (mg/g)")
    k_l_bar_inv: float = Field(2.5, gt=0.01, le=500.0, description="Langmuir affinity constant K_L (bar^-1)")
    k_f: float = Field(35.0, gt=0.1, le=1000.0, description="Freundlich capacity constant K_F")
    n_freundlich: float = Field(2.2, gt=0.2, le=10.0, description="Freundlich heterogeneity exponent n")
    c_bet: float = Field(85.0, gt=1.0, le=5000.0, description="BET constant C")
    v_mono_cm3_g: float = Field(45.0, gt=0.5, le=1000.0, description="BET monolayer volume V_m (cm3 STP/g)")
    max_pressure_bar: float = Field(1.0, gt=0.05, le=10.0)


class AdsorptionPoint(BaseModel):
    pressure_or_rel_p: float
    uptake: float


class AdsorptionResponse(BaseModel):
    model: str
    bet_surface_area_m2_g: float
    half_saturation_pressure_bar: float
    points: List[AdsorptionPoint]
