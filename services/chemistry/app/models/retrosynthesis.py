"""
Domain Models for Organic Retrosynthesis, Synthon Transforms, and Protecting Group Compatibility.
"""
from typing import List
from pydantic import BaseModel, Field


class DisconnectionTransform(BaseModel):
    id: str
    name: str
    category: str
    target_motif: str
    donor_synthon: str
    acceptor_synthon: str
    reagents: str
    stereoselectivity: str
    typical_yield_pct: float


class ProtectingGroupEntry(BaseModel):
    id: str
    name: str
    protects: str
    install_reagents: str
    deprotect_reagents: str
    stable_strong_acid: bool
    stable_strong_base: bool
    stable_grignard: bool
    stable_lah: bool
    stable_pd_h2: bool
    stable_fluoride: bool


class SynthesisStep(BaseModel):
    step_number: int
    reaction_name: str
    forward_substrates: str
    product: str
    reagents: str
    yield_pct: float


class SynthesisTargetSummary(BaseModel):
    id: str
    name: str
    formula: str
    target_mw: float
    difficulty: str
    step_count: int
    overall_yield_pct: float
    atom_economy_pct: float


class SynthesisTargetDetail(BaseModel):
    id: str
    name: str
    formula: str
    target_mw: float
    starting_feedstock_mw: float
    difficulty: str
    description: str
    step_count: int
    overall_yield_pct: float
    atom_economy_pct: float
    steps: List[SynthesisStep]


class ProtectingGroupCheckRequest(BaseModel):
    protecting_group_id: str = "pg-tbs"
    planned_conditions: List[str] = Field(
        default_factory=lambda: ["strong_base", "grignard"]
    )


class ProtectingGroupCheckResponse(BaseModel):
    protecting_group: ProtectingGroupEntry
    compatible: bool
    failed_conditions: List[str]
    recommended_orthogonal_ids: List[str]
    summary: str
