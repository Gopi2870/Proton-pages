from typing import List
from pydantic import BaseModel, Field


class IonExchangeRequest(BaseModel):
    """Input parameters for Ion-Exchange Column & Thomas Breakthrough Curve."""

    resin_capacity_eq_l: float = Field(default=1.9, gt=0.1, le=10.0)
    bed_volume_l: float = Field(default=50.0, gt=0.5, le=5000.0)
    flow_rate_l_min: float = Field(default=10.0, gt=0.1, le=1000.0)
    inlet_hardness_eq_l: float = Field(default=0.008, gt=0.0001, le=0.5)
    thomas_k_l_eq_min: float = Field(default=0.8, gt=0.05, le=20.0)


class BreakthroughPoint(BaseModel):
    time_min: float
    c_over_c0: float


class IonExchangeResponse(BaseModel):
    stoichiometric_time_min: float
    breakthrough_time_5pct_min: float
    bed_volumes_treated: float
    curve: List[BreakthroughPoint]
