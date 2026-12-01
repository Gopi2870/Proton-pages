"""
Domain Models for Organometallic Electron Counting, Tolman Sterics, and Cross-Coupling Catalysis.
"""
from enum import Enum
from typing import Dict, List, Optional
from pydantic import BaseModel, Field


class CatalyticReactionType(str, Enum):
    SUZUKI_MIYAURA = "suzuki_miyaura"
    HECK = "heck"
    BUCHWALD_HARTWIG = "buchwald_hartwig"
    WILKINSON_HYDROGENATION = "wilkinson_hydrogenation"
    GRUBBS_METATHESIS = "grubbs_metathesis"


class ArylSubstrateClass(str, Enum):
    ARYL_IODIDE = "aryl_iodide"
    ARYL_BROMIDE = "aryl_bromide"
    ARYL_CHLORIDE = "aryl_chloride"
    UNACTIVATED_ALKENE = "unactivated_alkene"


class LigandSpec(BaseModel):
    id: str
    name: str
    formula: str
    ligand_class: str
    denticity: int = Field(1, ge=1, le=6)
    neutral_electrons: int = Field(..., ge=1, le=6)
    ionic_electrons: int = Field(..., ge=2, le=6)
    ionic_charge: int = Field(0, ge=-2, le=1)
    tolman_cone_angle_deg: float = Field(..., ge=80.0, le=240.0)
    pi_acceptor_strength: str


class ElectronCountRequest(BaseModel):
    metal_symbol: str = Field(..., min_length=1, max_length=4)
    net_complex_charge: int = Field(0, ge=-4, le=4)
    ligand_ids: List[str] = Field(..., min_length=1, max_length=12)


class ElectronCountResponse(BaseModel):
    formula_display: str
    metal_symbol: str
    metal_group: int
    formal_oxidation_state: int
    d_electron_count: int
    coordination_number: int
    neutral_method_total: int
    ionic_method_total: int
    total_valence_electrons: int
    follows_18_electron_rule: bool
    electron_delta_from_18: int
    stability_classification: str
    predicted_geometry: str
    average_cone_angle_deg: float
    steric_crowding_level: str
    selected_ligands: List[LigandSpec]


class CatalyticCycleStep(BaseModel):
    step_number: int
    elementary_step: str
    intermediate_formula: str
    metal_oxidation_state: str
    valence_electron_count: int
    activation_barrier_kj_mol: float
    is_rate_determining: bool
    mechanistic_note: str


class CatalyticCycleRequest(BaseModel):
    reaction_type: CatalyticReactionType = CatalyticReactionType.SUZUKI_MIYAURA
    ligand_id: str = "pph3"
    substrate_class: ArylSubstrateClass = ArylSubstrateClass.ARYL_BROMIDE
    temperature_c: float = Field(80.0, ge=0.0, le=200.0)
    catalyst_loading_mol_pct: float = Field(2.0, gt=0.01, le=25.0)
    reaction_time_hours: float = Field(4.0, gt=0.1, le=72.0)


class CatalyticCycleResponse(BaseModel):
    reaction_name: str
    active_catalyst_species: str
    substrate_class: ArylSubstrateClass
    rate_determining_step: str
    effective_barrier_kj_mol: float
    turnover_frequency_per_hour: float
    turnover_number_ton: float
    predicted_conversion_percent: float
    steps: List[CatalyticCycleStep]
    kinetic_time_profile: List[Dict[str, float]]
    simulation_note: str
