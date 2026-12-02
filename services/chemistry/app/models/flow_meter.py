from typing import List, Literal
from pydantic import BaseModel, Field


class FlowMeterRequest(BaseModel):
    """Input parameters for Orifice & Venturi Differential Pressure Flowmeter Lab."""

    meter_type: Literal["orifice", "venturi"] = Field(default="orifice")
    pipe_diameter_m: float = Field(default=0.15, gt=0.02, le=2.0)
    throat_diameter_m: float = Field(default=0.075, gt=0.005, le=1.5)
    pressure_drop_pa: float = Field(default=25000.0, gt=100.0, le=1e6)
    fluid_density_kgm3: float = Field(default=998.0, gt=0.1, le=20000.0)


class FlowMeterCurvePoint(BaseModel):
    pressure_drop_kpa: float
    flow_l_s: float


class FlowMeterResponse(BaseModel):
    meter_type: str
    beta_ratio: float
    discharge_coeff_cd: float
    volumetric_flow_m3_s: float
    volumetric_flow_l_s: float
    permanent_loss_pct: float
    curve: List[FlowMeterCurvePoint]
