from pydantic import BaseModel, Field

class UltrafiltrationRequest(BaseModel):
    transmembrane_pressure_kpa: float = Field(150.0, gt=0, description="Transmembrane pressure (kPa)")
    membrane_resistance_m_inv: float = Field(1.2e12, gt=0, description="Intrinsic membrane resistance (1/m)")
    viscosity_pa_s: float = Field(0.001, gt=0, description="Permeate dynamic viscosity (Pa*s)")
    mass_transfer_coeff_m_s: float = Field(2.5e-5, gt=0, description="Boundary layer mass transfer coefficient (m/s)")
    bulk_concentration_g_l: float = Field(15.0, gt=0, description="Bulk solute concentration (g/L)")
    gel_concentration_g_l: float = Field(220.0, gt=0, description="Gel-layer limiting concentration (g/L)")

class UltrafiltrationResponse(BaseModel):
    pressure_controlled_flux_lmh: float
    gel_limited_flux_lmh: float
    operating_flux_lmh: float
    is_gel_polarized: bool
    wall_concentration_g_l: float
    polarization_modulus: float
    fouling_resistance_m_inv: float
