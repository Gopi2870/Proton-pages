from typing import List
from pydantic import BaseModel, Field


class FluidizedBedRequest(BaseModel):
    """Input parameters for Fluidized Bed Hydrodynamics & Minimum Fluidization Lab."""

    particle_diameter_m: float = Field(default=0.0004, gt=1e-6, le=0.05)
    particle_density_kgm3: float = Field(default=2500.0, gt=100.0, le=20000.0)
    gas_density_kgm3: float = Field(default=1.2, gt=0.05, le=2000.0)
    gas_viscosity_pas: float = Field(default=1.8e-5, gt=1e-7, le=1.0)
    void_fraction_mf: float = Field(default=0.45, gt=0.2, lt=0.9)
    static_bed_height_m: float = Field(default=0.8, gt=0.05, le=20.0)
    superficial_velocity_ms: float = Field(default=0.35, gt=0.001, le=50.0)


class FluidizationCurvePoint(BaseModel):
    velocity_ms: float
    pressure_drop_pa: float
    regime: str


class FluidizedBedResponse(BaseModel):
    archimedes_number: float
    reynolds_mf: float
    u_mf_ms: float
    u_terminal_ms: float
    operating_regime: str
    expanded_bed_height_m: float
    expanded_void_fraction: float
    fluidized_pressure_drop_pa: float
    curve: List[FluidizationCurvePoint]
