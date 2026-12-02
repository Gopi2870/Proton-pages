from typing import List, Literal
from pydantic import BaseModel, Field


class MembraneSeparationRequest(BaseModel):
    """Input parameters for Membrane Separation (Gas Permeation & Reverse Osmosis)."""

    mode: Literal["gas_permeation", "reverse_osmosis"] = Field(
        default="gas_permeation",
        description="Membrane separation mode",
    )
    # Gas permeation parameters
    feed_pressure_bar: float = Field(default=15.0, gt=0.1)
    permeate_pressure_bar: float = Field(default=1.0, gt=0.01)
    feed_mole_fraction_a: float = Field(default=0.21, gt=0.01, lt=0.99)
    permeance_a_gpu: float = Field(default=120.0, gt=0.1)
    permeance_b_gpu: float = Field(default=20.0, gt=0.01)
    stage_cut_theta: float = Field(default=0.35, gt=0.01, lt=0.95)
    feed_flow_mol_s: float = Field(default=5.0, gt=0.01)
    # Reverse osmosis parameters
    ro_feed_conc_kg_m3: float = Field(default=35.0, ge=0.1)
    ro_temp_c: float = Field(default=25.0, ge=0.0, le=80.0)
    ro_applied_pressure_bar: float = Field(default=55.0, gt=1.0)
    ro_water_permeability_lmh_bar: float = Field(default=1.8, gt=0.05)
    ro_salt_permeability_lmh: float = Field(default=0.45, gt=0.001)


class StageCutCurvePoint(BaseModel):
    stage_cut: float
    permeate_purity_a: float
    retentate_purity_a: float


class MembraneSeparationResponse(BaseModel):
    mode: str
    selectivity_alpha: float
    permeate_purity_a: float
    retentate_purity_a: float
    required_area_m2: float
    osmotic_pressure_bar: float
    water_flux_lmh: float
    salt_rejection_pct: float
    curve: List[StageCutCurvePoint]
