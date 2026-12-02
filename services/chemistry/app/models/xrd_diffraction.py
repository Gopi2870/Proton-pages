"""
Pydantic models for X-Ray Powder Diffraction & Bragg's Law Indexing.
"""
from typing import List
from pydantic import BaseModel, Field


class XrdCrystalSpec(BaseModel):
    id: str
    name: str
    formula: str
    lattice_type: str
    space_group: str
    a_angstrom: float
    notes: str


class XrdSimulationRequest(BaseModel):
    crystal_id: str = Field("si-diamond", description="Crystal standard ID")
    wavelength_angstrom: float = Field(1.5406, gt=0.4, lt=3.0, description="X-ray wavelength (Cu K-alpha = 1.5406 A)")
    crystallite_size_nm: float = Field(45.0, ge=5.0, le=500.0, description="Scherrer crystallite size (nm)")


class XrdPeakPoint(BaseModel):
    h: int
    k: int
    l: int
    d_spacing_angstrom: float
    two_theta_deg: float
    fwhm_deg: float
    relative_intensity: float


class XrdSimulationResponse(BaseModel):
    crystal: XrdCrystalSpec
    wavelength_angstrom: float
    crystallite_size_nm: float
    peaks: List[XrdPeakPoint]
