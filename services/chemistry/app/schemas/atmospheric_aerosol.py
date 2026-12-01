"""Pydantic validation schemas for Atmospheric Chemistry & Aerosol Microphysics (PR #059)."""

from typing import List, Optional
from pydantic import BaseModel, Field
from app.models.atmospheric_aerosol import (
    AerosolModeSpec,
    AerosolPresetRegime,
    CoagulationNucleationResult,
    GasParticlePartitioningResult,
    SizeDistributionResult,
)


class AtmosphericCatalogResponse(BaseModel):
    regimes: List[AerosolPresetRegime]


class SizeDistributionRequest(BaseModel):
    regime_id: str = Field("urban_polluted", description="Preset regime ID or custom overrides")
    custom_modes: Optional[List[AerosolModeSpec]] = Field(
        None,
        description="Optional custom lognormal modes overriding the preset",
    )
    temperature_k: float = Field(298.15, ge=190.0, le=340.0, description="Ambient temperature [K]")
    relative_humidity_pct: float = Field(55.0, ge=5.0, le=99.0, description="Relative humidity [%]")
    density_g_cm3: Optional[float] = Field(None, gt=0.5, le=4.0)
    kappa_hygroscopicity: Optional[float] = Field(None, ge=0.0, le=1.5)
    bins_count: int = Field(60, ge=25, le=120)


class SizeDistributionResponse(BaseModel):
    result: SizeDistributionResult


class CoagulationNucleationRequest(BaseModel):
    regime_id: str = Field("urban_polluted", description="Background aerosol regime providing condensation/coagulation sink")
    h2so4_vapor_cm3: float = Field(2.5e7, ge=1e4, le=1e10, description="Gas-phase H2SO4 concentration [molecules cm^-3]")
    nh3_ppb: float = Field(2.0, ge=0.01, le=200.0, description="Gas-phase NH3 mixing ratio [ppb]")
    temperature_k: float = Field(293.15, ge=200.0, le=330.0)
    pressure_hpa: float = Field(1013.25, ge=50.0, le=1050.0)
    relative_humidity_pct: float = Field(50.0, ge=5.0, le=98.0)
    duration_hours: float = Field(12.0, ge=0.5, le=72.0)
    steps_count: int = Field(24, ge=8, le=100)


class CoagulationNucleationResponse(BaseModel):
    result: CoagulationNucleationResult


class GasParticlePartitioningRequest(BaseModel):
    total_sulfate_ug_m3: float = Field(8.0, ge=0.0, le=200.0, description="Total sulfate SO4(2-) [ug m^-3]")
    total_nitrate_ug_m3: float = Field(12.0, ge=0.0, le=200.0, description="Total nitrate (HNO3 + NO3-) [ug m^-3]")
    total_ammonium_ug_m3: float = Field(6.5, ge=0.0, le=200.0, description="Total ammonium (NH3 + NH4+) [ug m^-3]")
    temperature_k: float = Field(293.15, ge=230.0, le=330.0)
    relative_humidity_pct: float = Field(65.0, ge=5.0, le=98.0)
    kappa_hygroscopicity: float = Field(0.55, ge=0.01, le=1.4)


class GasParticlePartitioningResponse(BaseModel):
    result: GasParticlePartitioningResult
