from typing import List
from pydantic import BaseModel, Field


class AgitatorMixingRequest(BaseModel):
    """Input parameters for Stirred-Tank Mixing & Rushton Turbine Scale-Up."""

    impeller_diameter_m: float = Field(default=0.45, gt=0.02, le=5.0)
    impeller_speed_rpm: float = Field(default=120.0, gt=5.0, le=2000.0)
    fluid_density_kgm3: float = Field(default=1020.0, gt=100.0, le=5000.0)
    fluid_viscosity_pas: float = Field(default=0.005, gt=1e-5, le=100.0)
    tank_volume_m3: float = Field(default=5.0, gt=0.01, le=500.0)


class MixingCurvePoint(BaseModel):
    speed_rpm: float
    reynolds_impeller: float
    power_kw: float


class AgitatorMixingResponse(BaseModel):
    reynolds_impeller: float
    power_number_np: float
    shaft_power_kw: float
    power_per_volume_kw_m3: float
    pumping_rate_m3_s: float
    curve: List[MixingCurvePoint]
