"""
FastAPI Endpoints for Organometallic 18-Electron Counting & Catalytic Cycle Simulation.
Mounted at /api/v1/chemistry/organometallic
"""
from typing import List
from fastapi import APIRouter, HTTPException, status

from services.chemistry.app.schemas.organometallic import (
    CatalyticCycleRequest,
    CatalyticCycleResponse,
    ElectronCountRequest,
    ElectronCountResponse,
    LigandSpec,
)
from services.chemistry.app.services.organometallic_service import OrganometallicService

router = APIRouter(prefix="/organometallic", tags=["Organometallic Catalysis & 18e Rule"])
service = OrganometallicService()


@router.get("/ligands", response_model=List[LigandSpec])
def list_ligands():
    """List curated organometallic L/X/L2 ligands with electron counts and Tolman cone angles."""
    return service.list_ligands()


@router.post("/electron-count", response_model=ElectronCountResponse)
def evaluate_complex_electrons(payload: ElectronCountRequest):
    """Calculate neutral and ionic valence electron counts, oxidation state, and predicted geometry."""
    try:
        return service.evaluate_complex(payload)
    except KeyError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.post("/catalytic-cycle", response_model=CatalyticCycleResponse)
def simulate_catalytic_cycle(payload: CatalyticCycleRequest):
    """Simulate a transition-metal catalytic cycle with elementary steps, TOF/TON, and conversion curves."""
    try:
        return service.simulate_catalytic_cycle(payload)
    except KeyError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
