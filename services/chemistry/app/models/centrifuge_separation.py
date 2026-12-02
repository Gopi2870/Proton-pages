from typing import List
from pydantic import BaseModel, Field


class CentrifugeRequest(BaseModel):
    """Input parameters for Tubular-Bowl Centrifugal Separation & Sigma Factor Lab."""

    bowl_radius_m: float = Field(default=0.075, gt=0.01, le=1.0)
    liquid_inner_radius_m: float = Field(default=0.035, gt=0.005, le=0.9)
    bowl_length_m: float = Field(default=0.75, gt=0.05, le=5.0)
    speed_rpm: float = Field(default=12000.0, gt=100.0, le=50000.0)
    particle_density_kgm3: float = Field(default=1450.0, gt=500.0, le=15000.0)
    fluid_density_kgm3: float = Field(default=1000.0, gt=100.0, le=5000.0)
    fluid_viscosity_pas: float = Field(default=0.0012, gt=1e-5, le=1.0)
    feed_flow_l_min: float = Field(default=15.0, gt=0.1, le=5000.0)


class CentrifugeCurvePoint(BaseModel):
    speed_rpm: float
    sigma_m2: float
    cut_size_um: float


class CentrifugeResponse(BaseModel):
    angular_velocity_rad_s: float
    relative_centrifugal_force_g: float
    sigma_factor_m2: float
    cut_diameter_um: float
    throughput_m3_h: float
    curve: List[CentrifugeCurvePoint]
