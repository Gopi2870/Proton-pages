"""
Domain Models for Inorganic Latimer & Frost Oxidation-State Diagrams.
"""
from typing import List
from pydantic import BaseModel


class LatimerSpecies(BaseModel):
    formula: str
    oxidation_state: float
    color_hex: str
    notes: str


class LatimerCouple(BaseModel):
    from_state: float
    to_state: float
    e0_volts: float


class LatimerSeriesSummary(BaseModel):
    id: str
    element_symbol: str
    element_name: str
    ph_regime: str
    ph_value: float
    species_count: int


class FrostPoint(BaseModel):
    formula: str
    oxidation_state: float
    volt_equivalent_ne0: float
    delta_g0_vs_element_kj: float
    disproportionates: bool
    adjacent_e_left: float | None
    adjacent_e_right: float | None
    color_hex: str
    notes: str


class PairwisePotentialRequest(BaseModel):
    series_id: str = "latimer-mn-acid"
    oxidized_state: float = 7.0
    reduced_state: float = 2.0


class PairwisePotentialResponse(BaseModel):
    series_id: str
    oxidized_formula: str
    reduced_formula: str
    electrons_n: float
    e0_volts: float
    delta_g0_kj_mol: float


class FrostDiagramResponse(BaseModel):
    id: str
    element_symbol: str
    element_name: str
    ph_regime: str
    ph_value: float
    thermodynamic_sink_formula: str
    thermodynamic_sink_state: float
    disproportionation_prone: List[str]
    points: List[FrostPoint]
    couples: List[LatimerCouple]
