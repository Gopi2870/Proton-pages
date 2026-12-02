"""
Pydantic models for Chemical Engineering Heat Exchanger & LMTD/NTU Design.
"""
from typing import Literal
from pydantic import BaseModel, Field


class HeatExchangerRequest(BaseModel):
    flow_arrangement: Literal["counterflow", "parallelflow"] = "counterflow"
    t_hot_in_k: float = Field(420.0, ge=280.0, le=1200.0)
    t_cold_in_k: float = Field(295.0, ge=250.0, le=800.0)
    c_hot_w_k: float = Field(2500.0, gt=10.0, le=100000.0, description="Hot stream heat capacity rate (W/K)")
    c_cold_w_k: float = Field(3200.0, gt=10.0, le=100000.0, description="Cold stream heat capacity rate (W/K)")
    u_w_m2k: float = Field(450.0, gt=5.0, le=10000.0, description="Overall heat transfer coefficient U (W/m2K)")
    area_m2: float = Field(8.5, gt=0.1, le=1000.0, description="Heat transfer surface area A (m2)")


class HeatExchangerResponse(BaseModel):
    flow_arrangement: str
    q_duty_kw: float
    t_hot_out_k: float
    t_cold_out_k: float
    lmtd_k: float
    ntu: float
    c_ratio: float
    effectiveness: float
