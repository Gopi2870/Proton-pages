from typing import List
from pydantic import BaseModel, Field


class RankineCycleRequest(BaseModel):
    """Input parameters for Steam Rankine Power Cycle Lab."""

    boiler_pressure_bar: float = Field(default=60.0, gt=5.0, le=220.0)
    turbine_inlet_temp_c: float = Field(default=480.0, gt=200.0, le=700.0)
    condenser_pressure_bar: float = Field(default=0.1, gt=0.02, le=2.0)
    turbine_efficiency: float = Field(default=0.85, gt=0.3, le=1.0)
    pump_efficiency: float = Field(default=0.80, gt=0.3, le=1.0)
    steam_mass_flow_kg_s: float = Field(default=15.0, gt=0.1, le=1000.0)


class RankineCurvePoint(BaseModel):
    boiler_pressure_bar: float
    thermal_efficiency_pct: float
    net_power_mw: float


class RankineCycleResponse(BaseModel):
    net_power_mw: float
    boiler_heat_mw: float
    thermal_efficiency_pct: float
    back_work_ratio_pct: float
    specific_steam_kg_kwh: float
    curve: List[RankineCurvePoint]
