"""
Domain Models for Bioinorganic Metalloenzymes, Cooperativity (Hill Equation), and Enzyme Inhibition.
"""
from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field


class OxygenCarrierType(str, Enum):
    HEMOGLOBIN = "hemoglobin"
    MYOGLOBIN = "myoglobin"


class InhibitionMode(str, Enum):
    NONE = "none"
    COMPETITIVE = "competitive"
    UNCOMPETITIVE = "uncompetitive"
    NONCOMPETITIVE = "noncompetitive"


class MetalloenzymeProfile(BaseModel):
    id: str
    name: str
    metal_cofactor: str
    oxidation_states: str
    coordination_geometry: str
    key_ligands: List[str]
    biological_reaction: str
    spin_and_spectroscopy_note: str


class OxygenBindingRequest(BaseModel):
    carrier: OxygenCarrierType = OxygenCarrierType.HEMOGLOBIN
    blood_ph: float = Field(7.4, ge=6.8, le=7.8)
    temperature_c: float = Field(37.0, ge=20.0, le=45.0)
    bpg_mm: float = Field(4.5, ge=0.0, le=12.0)


class SaturationPoint(BaseModel):
    po2_mmhg: float
    fractional_saturation_y: float


class OxygenBindingResponse(BaseModel):
    carrier: OxygenCarrierType
    hill_coefficient_n: float
    p50_mmhg: float
    lung_saturation_pct: float
    resting_tissue_saturation_pct: float
    active_muscle_saturation_pct: float
    o2_delivery_efficiency_pct: float
    curve: List[SaturationPoint]
    bohr_shift_explanation: str
    simulation_note: str


class EnzymeKineticsRequest(BaseModel):
    vmax_um_min: float = Field(100.0, gt=0.1, le=5000.0)
    km_mm: float = Field(2.5, gt=0.01, le=500.0)
    inhibition_mode: InhibitionMode = InhibitionMode.NONE
    inhibitor_conc_mm: float = Field(2.0, ge=0.0, le=500.0)
    ki_mm: float = Field(1.5, gt=0.01, le=500.0)
    max_substrate_mm: float = Field(20.0, gt=0.5, le=1000.0)


class VelocityPoint(BaseModel):
    substrate_mm: float
    velocity_um_min: float
    uninhibited_velocity_um_min: float


class EnzymeKineticsResponse(BaseModel):
    inhibition_mode: InhibitionMode
    apparent_vmax_um_min: float
    apparent_km_mm: float
    alpha_factor: float
    alpha_prime_factor: float
    kinetic_signature: str
    curve: List[VelocityPoint]
    simulation_note: str
