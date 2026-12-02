from typing import List
from pydantic import BaseModel, Field


class SedimentationRequest(BaseModel):
    """Input parameters for Gravity Sedimentation & Thickener Design (Kynch / Coe-Clevenger)."""

    feed_flow_m3_h: float = Field(default=120.0, gt=0.5, le=10000.0)
    feed_conc_kg_m3: float = Field(default=40.0, gt=1.0, le=500.0)
    underflow_conc_kg_m3: float = Field(default=280.0, gt=20.0, le=1200.0)
    stokes_velocity_m_h: float = Field(default=3.5, gt=0.05, le=100.0)
    richardson_zaki_n: float = Field(default=4.65, gt=1.0, le=10.0)
    solid_density_kg_m3: float = Field(default=2600.0, gt=500.0, le=15000.0)


class FluxCurvePoint(BaseModel):
    conc_kg_m3: float
    settling_vel_m_h: float
    solid_flux_kg_m2_h: float


class SedimentationResponse(BaseModel):
    required_thickener_area_m2: float
    thickener_diameter_m: float
    limiting_flux_kg_m2_h: float
    overflow_rate_m3_h: float
    underflow_rate_m3_h: float
    curve: List[FluxCurvePoint]
