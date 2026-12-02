from typing import List
from pydantic import BaseModel, Field


class RefrigerationCycleRequest(BaseModel):
    """Input parameters for Vapor-Compression Refrigeration & COP Lab."""

    evaporator_temp_c: float = Field(default=-10.0, ge=-80.0, le=25.0)
    condenser_temp_c: float = Field(default=40.0, ge=10.0, le=90.0)
    cooling_load_kw: float = Field(default=35.0, gt=0.1, le=5000.0)
    compressor_efficiency: float = Field(default=0.72, gt=0.2, le=1.0)


class RefrigerationCurvePoint(BaseModel):
    condenser_temp_c: float
    cop_carnot: float
    cop_actual: float
    compressor_power_kw: float


class RefrigerationCycleResponse(BaseModel):
    cop_carnot: float
    cop_actual: float
    compressor_power_kw: float
    condenser_heat_kw: float
    tons_refrigeration: float
    curve: List[RefrigerationCurvePoint]
