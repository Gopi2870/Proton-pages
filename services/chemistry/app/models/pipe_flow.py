from typing import List
from pydantic import BaseModel, Field


class PipeFlowRequest(BaseModel):
    """Input parameters for Pipe Flow & Darcy-Weisbach Friction / Pump Head Lab."""

    pipe_diameter_m: float = Field(default=0.1, gt=0.005, le=3.0)
    pipe_length_m: float = Field(default=150.0, gt=0.5, le=50000.0)
    roughness_m: float = Field(default=4.5e-5, ge=0.0, le=0.05)
    volumetric_flow_m3_s: float = Field(default=0.02, gt=1e-5, le=50.0)
    fluid_density_kgm3: float = Field(default=998.0, gt=0.1, le=20000.0)
    fluid_viscosity_pas: float = Field(default=0.001, gt=1e-6, le=10.0)
    pump_efficiency: float = Field(default=0.75, gt=0.1, le=1.0)


class PipeFlowCurvePoint(BaseModel):
    flow_m3_s: float
    head_loss_m: float
    pump_power_kw: float


class PipeFlowResponse(BaseModel):
    velocity_ms: float
    reynolds_number: float
    flow_regime: str
    friction_factor_f: float
    pressure_drop_pa: float
    head_loss_m: float
    pump_power_kw: float
    curve: List[PipeFlowCurvePoint]
