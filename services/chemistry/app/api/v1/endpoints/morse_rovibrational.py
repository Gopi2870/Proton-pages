"""
API Endpoints for Morse Anharmonic Oscillator & Rovibrational P/R-Branch IR Simulation.
"""
from typing import List
from fastapi import APIRouter, HTTPException

from services.chemistry.app.schemas.morse_rovibrational import (
    DiatomicSpec,
    MorseRovibrationalRequest,
    MorseRovibrationalResponse,
)
from services.chemistry.app.services.morse_rovibrational_service import (
    MorseRovibrationalService,
)

router = APIRouter(prefix="/rovibrational", tags=["Quantum & Rovibrational Spectroscopy"])
_service = MorseRovibrationalService()


@router.get("/molecules", response_model=List[DiatomicSpec])
async def list_diatomic_molecules():
    return _service.list_molecules()


@router.post("/simulate", response_model=MorseRovibrationalResponse)
async def simulate_morse_rovibrational(req: MorseRovibrationalRequest):
    try:
        return _service.simulate(req)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
