"""
Domain Models for Solid-State Band Structure, Carrier Statistics, and Semiconductor Doping.
"""
from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field


class GapNature(str, Enum):
    DIRECT = "Direct Band Gap"
    INDIRECT = "Indirect Band Gap"


class DopingType(str, Enum):
    INTRINSIC = "intrinsic"
    N_TYPE = "n_type"
    P_TYPE = "p_type"


class SemiconductorMaterial(BaseModel):
    id: str
    name: str
    formula: str
    crystal_structure: str
    gap_nature: GapNature
    eg_0k_ev: float
    varshni_alpha_ev_per_k: float
    varshni_beta_k: float
    m_eff_electron: float
    m_eff_hole: float
    dielectric_constant: float
    lattice_constant_a: float
    application_notes: str


class BandSimulationRequest(BaseModel):
    material_id: str = "si"
    temperature_k: float = Field(300.0, ge=50.0, le=1200.0)
    doping_type: DopingType = DopingType.N_TYPE
    dopant_concentration_cm3: float = Field(1.0e16, ge=0.0, le=1.0e20)


class DispersionPoint(BaseModel):
    k_normalized: float
    valence_band_ev: float
    conduction_band_ev: float
    fermi_level_ev: float


class BandSimulationResponse(BaseModel):
    material: SemiconductorMaterial
    temperature_k: float
    bandgap_at_t_ev: float
    optical_cutoff_wavelength_nm: float
    predicted_optical_appearance: str
    nc_cm3: float
    nv_cm3: float
    intrinsic_carrier_ni_cm3: float
    electron_concentration_n_cm3: float
    hole_concentration_p_cm3: float
    fermi_level_rel_vbm_ev: float
    intrinsic_fermi_rel_vbm_ev: float
    conductivity_regime: str
    dispersion_curve: List[DispersionPoint]
    simulation_note: str
