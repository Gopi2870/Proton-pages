"""
Domain Models for Woodward-Hoffmann Orbital Symmetry & Pericyclic Reaction Analysis.
"""
from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field


class PericyclicReactionClass(str, Enum):
    ELECTROCYCLIZATION = "electrocyclization"
    CYCLOADDITION = "cycloaddition"
    SIGMATROPIC_SHIFT = "sigmatropic_shift"


class ActivationMode(str, Enum):
    THERMAL = "thermal"
    PHOTOCHEMICAL = "photochemical"


class FrontierOrbitalLobe(BaseModel):
    atom_index: int
    homo_coefficient: float
    homo_phase: int
    lumo_coefficient: float
    lumo_phase: int


class PericyclicPreset(BaseModel):
    id: str
    title: str
    reaction_class: PericyclicReactionClass
    pi_electrons: int
    component_a_electrons: int
    component_b_electrons: int
    activation_mode: ActivationMode
    substrate_example: str
    product_example: str
    stereochemical_outcome: str


class ElectrocyclizationRequest(BaseModel):
    pi_electrons: int = Field(4, ge=2, le=12, description="Conjugated polyene pi electrons (even integer: 2,4,6,8...)")
    activation_mode: ActivationMode = ActivationMode.THERMAL
    substituent_config: str = Field("E,Z", description="Terminal alkene stereochemistry, e.g., E,Z or E,E")


class ElectrocyclizationResponse(BaseModel):
    pi_electrons: int
    electron_system_class: str
    activation_mode: ActivationMode
    frontier_orbital_used: str
    terminal_phase_relationship: str
    allowed_rotation_mode: str
    predicted_ring_stereochemistry: str
    symmetry_status: str
    homo_lobe_count: int
    orbital_lobes: List[FrontierOrbitalLobe]
    explanation: str


class CycloadditionRequest(BaseModel):
    component_a_electrons: int = Field(4, ge=2, le=10)
    component_b_electrons: int = Field(2, ge=2, le=10)
    activation_mode: ActivationMode = ActivationMode.THERMAL
    geometry_a: str = Field("suprafacial", description="suprafacial or antarafacial")
    geometry_b: str = Field("suprafacial", description="suprafacial or antarafacial")


class CycloadditionResponse(BaseModel):
    notation: str
    total_electrons: int
    electron_system_class: str
    activation_mode: ActivationMode
    is_symmetry_allowed: bool
    facial_selection: str
    endo_rule_note: str
    explanation: str


class SigmatropicRequest(BaseModel):
    order_i: int = Field(3, ge=1, le=7)
    order_j: int = Field(3, ge=1, le=7)
    activation_mode: ActivationMode = ActivationMode.THERMAL
    is_hydrogen_shift: bool = False


class SigmatropicResponse(BaseModel):
    notation: str
    total_mobile_electrons: int
    activation_mode: ActivationMode
    allowed_pathway: str
    migrating_group_stereochemistry: str
    is_thermally_allowed_suprafacial: bool
    explanation: str
