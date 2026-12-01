"""
FastAPI Endpoints for Solid-State Band Structure & Semiconductor Carrier Statistics.
Mounted at /api/v1/chemistry/solid-state
"""
from typing import List
from fastapi import APIRouter, HTTPException, status

from services.chemistry.app.schemas.solid_state import (
    BandSimulationRequest,
    BandSimulationResponse,
    SemiconductorMaterial,
)
from services.chemistry.app.services.solid_state_service import SolidStateService

router = APIRouter(prefix="/solid-state", tags=["Solid-State Band Structure & Semiconductors"])
service = SolidStateService()


@router.get("/materials", response_model=List[SemiconductorMaterial])
def list_semiconductors():
    """List curated semiconductors with Varshni parameters, effective masses, and crystal structures."""
    return service.list_materials()


@router.post("/band-simulate", response_model=BandSimulationResponse)
def simulate_band_structure(payload: BandSimulationRequest):
    """Compute temperature-dependent bandgap, carrier concentrations, Fermi level, and E(k) dispersion."""
    try:
        return service.simulate_bands(payload)
    except KeyError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
