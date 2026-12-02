"""
API Endpoints for Multi-Technique NMR / FTIR / UV-Vis / EI-MS Spectral Reference Atlas.
"""
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query

from services.chemistry.app.schemas.spectral_atlas import (
    SpectralDiagnosisRequest,
    SpectralDiagnosisResponse,
    SpectralMotifSpec,
)
from services.chemistry.app.services.spectral_atlas_service import SpectralAtlasService

router = APIRouter(prefix="/spectral-atlas", tags=["Spectroscopic Correlation Atlas"])
_service = SpectralAtlasService()


@router.get("/motifs", response_model=List[SpectralMotifSpec])
async def list_spectral_motifs(search: Optional[str] = Query(None)):
    return _service.list_motifs(search)


@router.post("/diagnose", response_model=SpectralDiagnosisResponse)
async def diagnose_spectral_peaks(req: SpectralDiagnosisRequest):
    try:
        return _service.diagnose_peaks(req)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
