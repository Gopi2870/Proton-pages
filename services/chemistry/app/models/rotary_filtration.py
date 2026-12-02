from typing import List
from pydantic import BaseModel, Field


class RotaryFiltrationRequest(BaseModel):
    """Input parameters for Constant-Pressure & Rotary Vacuum Drum Filtration."""

    pressure_drop_pa: float = Field(default=65000.0, gt=1000.0, le=1e6)
    slurry_conc_kg_m3: float = Field(default=45.0, gt=0.5, le=500.0)
    filtrate_viscosity_pas: float = Field(default=0.001, gt=1e-5, le=1.0)
    alpha_0: float = Field(default=1.2e10, gt=1e6)
    compressibility_s: float = Field(default=0.35, ge=0.0, le=0.95)
    medium_resistance_rm: float = Field(default=2.5e10, gt=1e7)
    drum_area_m2: float = Field(default=12.0, gt=0.1, le=200.0)
    submergence_fraction: float = Field(default=0.35, gt=0.05, lt=0.8)
    drum_speed_rpm: float = Field(default=0.5, gt=0.05, le=10.0)


class FiltrationTimePoint(BaseModel):
    time_s: float
    filtrate_vol_per_area_m: float
    t_over_v_s_m: float


class RotaryFiltrationResponse(BaseModel):
    specific_cake_resistance_m_kg: float
    cycle_time_s: float
    filtration_time_s: float
    filtrate_rate_m3_h: float
    dry_cake_rate_kg_h: float
    curve: List[FiltrationTimePoint]
