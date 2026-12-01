"""
FastAPI Endpoints for Woodward-Hoffmann Pericyclic Selection Rules & Frontier MO Diagrams.
Mounted at /api/v1/chemistry/pericyclic
"""
from typing import List
from fastapi import APIRouter, HTTPException, status

from services.chemistry.app.schemas.pericyclic import (
    CycloadditionRequest,
    CycloadditionResponse,
    ElectrocyclizationRequest,
    ElectrocyclizationResponse,
    PericyclicPreset,
    SigmatropicRequest,
    SigmatropicResponse,
)
from services.chemistry.app.services.pericyclic_service import PericyclicService

router = APIRouter(prefix="/pericyclic", tags=["Woodward-Hoffmann & Pericyclic Reactions"])
service = PericyclicService()


@router.get("/presets", response_model=List[PericyclicPreset])
def list_pericyclic_presets():
    """List canonical thermal and photochemical pericyclic reaction benchmarks."""
    return service.list_presets()


@router.post("/electrocyclization", response_model=ElectrocyclizationResponse)
def analyze_electrocyclization(payload: ElectrocyclizationRequest):
    """Evaluate Hückel FMO terminal phase symmetry and conrotatory/disrotatory stereochemistry."""
    try:
        return service.analyze_electrocyclization(payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.post("/cycloaddition", response_model=CycloadditionResponse)
def analyze_cycloaddition(payload: CycloadditionRequest):
    """Evaluate [m+n] cycloaddition orbital symmetry allowability under thermal or photochemical conditions."""
    return service.analyze_cycloaddition(payload)


@router.post("/sigmatropic", response_model=SigmatropicResponse)
def analyze_sigmatropic(payload: SigmatropicRequest):
    """Determine suprafacial/antarafacial and retention/inversion pathway for [i,j]-sigmatropic shifts."""
    try:
        return service.analyze_sigmatropic(payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
