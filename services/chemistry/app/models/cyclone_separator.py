from typing import List
from pydantic import BaseModel, Field


class CycloneSeparatorRequest(BaseModel):
    """Input parameters for Cyclone Separator (Lapple Model) simulation."""

    cyclone_diameter_m: float = Field(default=0.6, gt=0.05, le=5.0)
    inlet_velocity_ms: float = Field(default=18.0, gt=1.0, le=60.0)
    particle_density_kgm3: float = Field(default=2400.0, gt=100.0, le=20000.0)
    gas_density_kgm3: float = Field(default=1.2, gt=0.05, le=100.0)
    gas_viscosity_pas: float = Field(default=1.85e-5, gt=1e-7, le=1.0)
    effective_turns_ne: float = Field(default=5.0, gt=1.0, le=15.0)
    target_particle_um: float = Field(default=10.0, gt=0.1, le=500.0)


class GradeEfficiencyPoint(BaseModel):
    particle_um: float
    efficiency_pct: float


class CycloneSeparatorResponse(BaseModel):
    cut_diameter_um: float
    target_efficiency_pct: float
    pressure_drop_pa: float
    inlet_width_m: float
    inlet_height_m: float
    grade_curve: List[GradeEfficiencyPoint]
