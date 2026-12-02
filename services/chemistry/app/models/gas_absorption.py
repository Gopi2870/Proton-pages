from typing import List
from pydantic import BaseModel, Field


class GasAbsorptionRequest(BaseModel):
    """Input parameters for Packed-Column Gas Absorption (HTU / NTU)."""

    gas_flow_mol_s: float = Field(default=25.0, gt=0.1, le=5000.0)
    liquid_flow_mol_s: float = Field(default=40.0, gt=0.1, le=5000.0)
    henry_slope_m: float = Field(default=1.1, gt=0.05, le=50.0)
    inlet_gas_mole_frac: float = Field(default=0.05, gt=0.001, lt=0.5)
    target_removal_pct: float = Field(default=95.0, gt=10.0, le=99.9)
    htu_og_m: float = Field(default=0.65, gt=0.05, le=10.0)


class AbsorptionProfilePoint(BaseModel):
    height_frac: float
    gas_mole_frac: float
    liquid_mole_frac: float


class GasAbsorptionResponse(BaseModel):
    absorption_factor_a: float
    outlet_gas_mole_frac: float
    outlet_liquid_mole_frac: float
    ntu_og: float
    packing_height_m: float
    profile: List[AbsorptionProfilePoint]
