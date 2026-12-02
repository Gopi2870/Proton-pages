from typing import List, Literal
from pydantic import BaseModel, Field


class PackedBedRequest(BaseModel):
    """Input parameters for Packed-Bed Catalytic Reactor (PBR) and Thiele modulus simulation."""

    geometry: Literal["sphere", "slab", "cylinder"] = Field(
        default="sphere",
        description="Catalyst pellet geometry for Thiele modulus and effectiveness factor",
    )
    rate_constant_k: float = Field(
        default=0.15,
        gt=0,
        description="Intrinsic first-order rate constant k (s^-1)",
    )
    effective_diffusivity_de: float = Field(
        default=2.5e-6,
        gt=0,
        description="Effective pore diffusivity D_e (m^2/s)",
    )
    pellet_radius_m: float = Field(
        default=0.003,
        gt=0,
        description="Catalyst pellet radius or half-thickness R (m)",
    )
    bed_void_fraction: float = Field(
        default=0.42,
        gt=0.05,
        lt=0.95,
        description="Packed bed void fraction epsilon (dimensionless)",
    )
    superficial_velocity_ms: float = Field(
        default=0.8,
        gt=0,
        description="Superficial fluid velocity u_0 (m/s)",
    )
    fluid_density_kgm3: float = Field(
        default=1.18,
        gt=0,
        description="Fluid density rho (kg/m^3)",
    )
    fluid_viscosity_pas: float = Field(
        default=1.85e-5,
        gt=0,
        description="Fluid dynamic viscosity mu (Pa*s)",
    )
    bed_length_m: float = Field(
        default=2.5,
        gt=0,
        description="Packed bed length L (m)",
    )
    inlet_pressure_pa: float = Field(
        default=202650.0,
        gt=0,
        description="Reactor inlet pressure P_0 (Pa)",
    )
    observed_rate_mol_m3_s: float = Field(
        default=1.2,
        gt=0,
        description="Observed volumetric reaction rate -r_A,obs (mol/m^3/s) for Weisz-Prater check",
    )
    bulk_concentration_mol_m3: float = Field(
        default=40.0,
        gt=0,
        description="Bulk reactant concentration C_As (mol/m^3)",
    )


class EffectivenessCurvePoint(BaseModel):
    thiele_modulus: float
    effectiveness_factor: float


class AxialProfilePoint(BaseModel):
    position_m: float
    pressure_ratio_y: float
    conversion_x: float


class PackedBedResponse(BaseModel):
    geometry: str
    thiele_modulus: float
    effectiveness_factor: float
    weisz_prater_cwp: float
    regime: str
    ergun_dp_dl_pa_m: float
    total_pressure_drop_pa: float
    outlet_pressure_pa: float
    outlet_conversion: float
    effectiveness_curve: List[EffectivenessCurvePoint]
    axial_profile: List[AxialProfilePoint]
