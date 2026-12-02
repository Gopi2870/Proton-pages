from typing import List, Literal
from pydantic import BaseModel, Field


class CombustionFlameRequest(BaseModel):
    """Input parameters for Adiabatic Flame Temperature & Combustion Stoichiometry Lab."""

    fuel: Literal["methane", "ethane", "propane", "hydrogen"] = Field(default="methane")
    equivalence_ratio_phi: float = Field(default=0.9, gt=0.2, le=2.0)
    inlet_temp_c: float = Field(default=25.0, ge=-20.0, le=600.0)
    heat_loss_pct: float = Field(default=5.0, ge=0.0, le=50.0)


class FlameCurvePoint(BaseModel):
    equivalence_ratio: float
    flame_temp_c: float


class CombustionFlameResponse(BaseModel):
    fuel: str
    stoich_afr_mass: float
    actual_afr_mass: float
    excess_air_pct: float
    adiabatic_flame_temp_c: float
    flue_co2_pct: float
    flue_h2o_pct: float
    flue_o2_pct: float
    curve: List[FlameCurvePoint]
