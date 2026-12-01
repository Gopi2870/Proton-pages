"""Domain models for Atmospheric Chemistry & Aerosol Microphysics (PR #059)."""

from typing import Dict, List, Optional
from pydantic import BaseModel, Field


class AerosolModeSpec(BaseModel):
    mode_name: str = Field(..., description="nucleation, aitken, accumulation, or coarse")
    number_conc_cm3: float = Field(..., ge=0.0, description="Modal number concentration N_i [cm^-3]")
    geometric_mean_diameter_nm: float = Field(..., gt=1.0, description="Geometric mean diameter D_g [nm]")
    geometric_std_dev: float = Field(..., gt=1.0, le=3.5, description="Geometric standard deviation sigma_g")


class AerosolPresetRegime(BaseModel):
    id: str
    name: str
    environment: str
    modes: List[AerosolModeSpec]
    density_g_cm3: float
    kappa_hygroscopicity: float
    refractive_index_real: float
    single_scattering_albedo: float
    sulfate_ug_m3: float
    nitrate_ug_m3: float
    ammonium_ug_m3: float
    organic_ug_m3: float
    description: str


class SizeDistributionPoint(BaseModel):
    diameter_nm: float
    dn_dlogdp_cm3: float
    ds_dlogdp_um2_cm3: float
    dv_dlogdp_um3_cm3: float


class SizeDistributionResult(BaseModel):
    regime_name: str
    temperature_k: float
    relative_humidity_pct: float
    hygroscopic_growth_factor: float
    total_number_cm3: float
    total_surface_area_um2_cm3: float
    total_volume_um3_cm3: float
    pm1_ug_m3: float
    pm25_ug_m3: float
    pm10_ug_m3: float
    effective_diameter_nm: float
    extinction_coeff_Mm_inv: float
    scattering_coeff_Mm_inv: float
    angstrom_exponent: float
    koschmieder_visibility_km: float
    distribution_curve: List[SizeDistributionPoint]
    scientific_notes: str


class CoagulationTrajectoryPoint(BaseModel):
    time_hours: float
    nucleation_cm3: float
    aitken_cm3: float
    accumulation_cm3: float
    total_number_cm3: float
    mean_diameter_nm: float
    nucleation_rate_cm3_s: float


class CoagulationNucleationResult(BaseModel):
    temperature_k: float
    pressure_hpa: float
    h2so4_vapor_cm3: float
    nh3_ppb: float
    relative_humidity_pct: float
    initial_nucleation_rate_cm3_s: float
    coagulation_kernel_self_cm3_s: float
    coagulation_kernel_scav_cm3_s: float
    condensation_sink_s_inv: float
    characteristic_coag_timescale_hr: float
    final_total_number_cm3: float
    number_decay_fraction: float
    trajectory: List[CoagulationTrajectoryPoint]
    microphysics_summary: str


class HygroscopicGrowthPoint(BaseModel):
    relative_humidity_pct: float
    growth_factor: float
    wet_diameter_nm: float
    wet_pm25_ug_m3: float


class GasParticlePartitioningResult(BaseModel):
    temperature_k: float
    relative_humidity_pct: float
    total_sulfate_ug_m3: float
    total_nitrate_ug_m3: float
    total_ammonium_ug_m3: float
    sulfate_neutralization_ratio: float
    chemical_regime: str
    deliquescence_rh_pct: float
    kp_nh4no3_ppb2: float
    particulate_so4_ug_m3: float
    particulate_no3_ug_m3: float
    particulate_nh4_ug_m3: float
    gas_hno3_ug_m3: float
    gas_nh3_ug_m3: float
    particulate_nitrate_fraction: float
    inorganic_pm25_dry_ug_m3: float
    inorganic_pm25_wet_ug_m3: float
    hygroscopic_growth_factor: float
    kohler_growth_curve: List[HygroscopicGrowthPoint]
    thermodynamic_notes: str
