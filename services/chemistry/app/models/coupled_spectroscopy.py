"""
Domain Models for Coupled 1H NMR + FTIR + EI-MS Structure Elucidation & DBE Diagnostics.
"""
from typing import Dict, List, Optional
from pydantic import BaseModel, Field


class NmrMultipletSpec(BaseModel):
    shift_ppm: float
    multiplicity: str
    splitting_lines: int = Field(..., ge=1, le=9)
    integration_h: int = Field(..., ge=1)
    j_coupling_hz: float = Field(0.0, ge=0.0, le=20.0)
    assignment: str


class IrPeakSpec(BaseModel):
    wavenumber_cm1: float
    transmittance_pct: float = Field(..., ge=5.0, le=98.0)
    shape: str
    bond_assignment: str


class MsPeakSpec(BaseModel):
    mz: int = Field(..., ge=1)
    relative_intensity: float = Field(..., ge=0.0, le=100.0)
    annotation: str


class SpectrumPoint(BaseModel):
    x: float
    y: float


class SpectralUnknownSummary(BaseModel):
    id: str
    title: str
    formula: str
    dbe: int
    difficulty: str
    candidate_structures: List[str]


class SpectralUnknownDetail(SpectralUnknownSummary):
    spectrometer_freq_mhz: float = 400.0
    ir_peaks: List[IrPeakSpec]
    nmr_multiplets: List[NmrMultipletSpec]
    ms_peaks: List[MsPeakSpec]
    nmr_spectrum_curve: List[SpectrumPoint]
    ir_spectrum_curve: List[SpectrumPoint]


class ElucidationVerifyRequest(BaseModel):
    unknown_id: str
    selected_structure: str = Field(..., min_length=2, max_length=120)


class ElucidationVerifyResponse(BaseModel):
    unknown_id: str
    is_correct: bool
    correct_structure: str
    formula: str
    dbe: int
    diagnostic_rationale: str


class FormulaDbeRequest(BaseModel):
    carbon: int = Field(..., ge=1, le=60)
    hydrogen: int = Field(..., ge=0, le=140)
    nitrogen: int = Field(0, ge=0, le=20)
    oxygen: int = Field(0, ge=0, le=20)
    halogen: int = Field(0, ge=0, le=20)


class FormulaDbeResponse(BaseModel):
    formula: str
    dbe: float
    nominal_mass: int
    even_electron_rule_valid: bool
    nitrogen_rule_note: str
    structural_hints: List[str]
