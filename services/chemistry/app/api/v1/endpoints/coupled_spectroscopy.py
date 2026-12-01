"""
FastAPI Endpoints for Coupled 1H NMR + FTIR + EI-MS Structure Elucidation.
Mounted at /api/v1/chemistry/elucidation
"""
from typing import List
from fastapi import APIRouter, HTTPException, status

from services.chemistry.app.schemas.coupled_spectroscopy import (
    ElucidationVerifyRequest,
    ElucidationVerifyResponse,
    FormulaDbeRequest,
    FormulaDbeResponse,
    SpectralUnknownDetail,
    SpectralUnknownSummary,
)
from services.chemistry.app.services.coupled_spectroscopy_service import CoupledSpectroscopyService

router = APIRouter(prefix="/elucidation", tags=["Coupled Spectroscopy & Structure Elucidation"])
service = CoupledSpectroscopyService()


@router.get("/unknowns", response_model=List[SpectralUnknownSummary])
def list_spectral_unknowns():
    """List coupled multi-spectroscopy unknown structure elucidation challenges."""
    return service.list_unknowns()


@router.get("/unknowns/{unknown_id}", response_model=SpectralUnknownDetail)
def get_spectral_unknown(unknown_id: str):
    """Fetch synchronized FTIR, 400 MHz 1H NMR, and EI-MS spectra for an unknown compound."""
    detail = service.get_unknown(unknown_id)
    if detail is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Unknown '{unknown_id}' not found.")
    return detail


@router.post("/verify", response_model=ElucidationVerifyResponse)
def verify_elucidation_guess(payload: ElucidationVerifyRequest):
    """Grade student structure elucidation identification and return diagnostic spectral rationale."""
    res = service.verify_guess(payload.unknown_id, payload.selected_structure)
    if res is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Unknown '{payload.unknown_id}' not found.")
    return res


@router.post("/dbe", response_model=FormulaDbeResponse)
def calculate_formula_dbe(payload: FormulaDbeRequest):
    """Calculate Degree of Unsaturation (IHD/DBE) and Nitrogen Rule validity from formula."""
    return service.compute_dbe(payload)
