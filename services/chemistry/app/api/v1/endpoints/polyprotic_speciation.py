"""
API Endpoints for Polyprotic Acid-Base Alpha Speciation & Van Slyke Buffer Capacity.
"""
from typing import List
from fastapi import APIRouter, HTTPException

from services.chemistry.app.schemas.polyprotic_speciation import (
    PolyproticAnalysisRequest,
    PolyproticAnalysisResponse,
    PolyproticSystemSpec,
)
from services.chemistry.app.services.polyprotic_speciation_service import (
    PolyproticSpeciationService,
)

router = APIRouter(prefix="/polyprotic", tags=["Acid-Base Equilibrium & Speciation"])
_service = PolyproticSpeciationService()


@router.get("/systems", response_model=List[PolyproticSystemSpec])
async def list_polyprotic_systems():
    return _service.list_systems()


@router.post("/analyze", response_model=PolyproticAnalysisResponse)
async def analyze_polyprotic_speciation(req: PolyproticAnalysisRequest):
    try:
        return _service.analyze(req)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
