from typing import Literal
from pydantic import BaseModel, Field


class JouleThomsonRequest(BaseModel):
    gas: Literal["nitrogen", "methane", "carbon_dioxide", "helium"] = Field(default="nitrogen")
    inlet_temp_c: float = Field(default=25.0, ge=-150.0, le=500.0)
    inlet_pressure_bar: float = Field(default=100.0, gt=2.0, le=500.0)
    outlet_pressure_bar: float = Field(default=1.0, gt=0.1, le=200.0)


class JouleThomsonResponse(BaseModel):
    gas: str
    mu_jt_k_bar: float
    inversion_temp_c: float
    outlet_temp_c: float
    temp_change_c: float
    effect: str
