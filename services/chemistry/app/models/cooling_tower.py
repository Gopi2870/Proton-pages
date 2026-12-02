from typing import List
from pydantic import BaseModel, Field


class CoolingTowerRequest(BaseModel):
    """Input parameters for Cooling Tower Psychrometrics & Merkel NTU Lab."""

    water_inlet_temp_c: float = Field(default=42.0, gt=15.0, le=80.0)
    water_outlet_temp_c: float = Field(default=28.0, gt=10.0, le=60.0)
    air_wet_bulb_temp_c: float = Field(default=22.0, gt=0.0, le=45.0)
    water_flow_kg_s: float = Field(default=50.0, gt=0.5, le=5000.0)
    liquid_to_gas_ratio: float = Field(default=1.2, gt=0.2, le=5.0)


class MerkelCurvePoint(BaseModel):
    water_temp_c: float
    sat_enthalpy_kj_kg: float
    air_enthalpy_kj_kg: float


class CoolingTowerResponse(BaseModel):
    cooling_range_c: float
    approach_c: float
    merkel_ntu: float
    evaporation_loss_kg_s: float
    evaporation_loss_pct: float
    air_outlet_enthalpy_kj_kg: float
    curve: List[MerkelCurvePoint]
