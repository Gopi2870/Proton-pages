from typing import List
from pydantic import BaseModel, Field


class TrayDryerRequest(BaseModel):
    """Input parameters for Tray Dryer & Constant/Falling-Rate Drying Kinetics."""

    dry_solid_mass_kg: float = Field(default=50.0, gt=0.1, le=5000.0)
    drying_area_m2: float = Field(default=4.0, gt=0.1, le=500.0)
    initial_moisture_x0: float = Field(default=0.35, gt=0.02, le=2.0)
    critical_moisture_xc: float = Field(default=0.15, gt=0.01, le=1.5)
    equilibrium_moisture_xstar: float = Field(default=0.02, ge=0.0, le=0.5)
    final_moisture_xf: float = Field(default=0.04, gt=0.005, le=1.0)
    constant_rate_nc_kg_m2_h: float = Field(default=1.8, gt=0.05, le=20.0)


class DryingCurvePoint(BaseModel):
    time_h: float
    moisture_x: float
    drying_rate_kg_m2_h: float


class TrayDryerResponse(BaseModel):
    constant_rate_time_h: float
    falling_rate_time_h: float
    total_drying_time_h: float
    water_removed_kg: float
    curve: List[DryingCurvePoint]
