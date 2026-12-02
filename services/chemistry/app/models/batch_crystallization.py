from typing import List, Literal
from pydantic import BaseModel, Field


class BatchCrystallizationRequest(BaseModel):
    """Input parameters for batch cooling crystallization & population balance (PBE)."""

    cooling_profile: Literal["linear", "cubic", "natural"] = Field(
        default="cubic",
        description="Cooling trajectory T(t) from T_initial to T_final",
    )
    initial_temp_c: float = Field(default=70.0, ge=20.0, le=120.0)
    final_temp_c: float = Field(default=15.0, ge=0.0, le=80.0)
    batch_time_min: float = Field(default=120.0, gt=5.0, le=600.0)
    initial_conc_kg_m3: float = Field(default=320.0, gt=10.0)
    crystal_density_kg_m3: float = Field(default=1550.0, gt=500.0)
    shape_factor_kv: float = Field(default=0.5236, gt=0.1, le=1.0)
    nucleation_kb: float = Field(default=1.5e7, gt=0.0)
    nucleation_order_b: float = Field(default=1.6, gt=0.1, le=5.0)
    growth_kg_m_s: float = Field(default=8.0e-5, gt=0.0)
    growth_order_g: float = Field(default=1.2, gt=0.1, le=4.0)
    seed_mass_kg_m3: float = Field(default=2.0, ge=0.0)
    seed_size_m: float = Field(default=5.0e-5, gt=1e-6)


class CrystallizationTimePoint(BaseModel):
    time_min: float
    temp_c: float
    conc_kg_m3: float
    solubility_kg_m3: float
    supersaturation_sigma: float
    mean_size_um: float


class BatchCrystallizationResponse(BaseModel):
    cooling_profile: str
    final_conc_kg_m3: float
    final_solubility_kg_m3: float
    crystal_yield_pct: float
    mean_crystal_size_um: float
    final_nuclei_count_per_m3: float
    max_supersaturation_sigma: float
    trajectory: List[CrystallizationTimePoint]
