"""
API Endpoints for Inorganic Latimer Chains & Frost Oxidation-State Stability Diagrams.
"""
from typing import List
from fastapi import APIRouter, HTTPException

from services.chemistry.app.schemas.latimer_frost import (
    FrostDiagramResponse,
    LatimerSeriesSummary,
    PairwisePotentialRequest,
    PairwisePotentialResponse,
)
from services.chemistry.app.services.latimer_frost_service import LatimerFrostService

router = APIRouter(prefix="/latimer-frost", tags=["Inorganic Electrochemistry & Frost Diagrams"])
_service = LatimerFrostService()


@router.get("/series", response_model=List[LatimerSeriesSummary])
async def list_latimer_series():
    return _service.list_series()


@router.get("/series/{series_id}", response_model=FrostDiagramResponse)
async def get_frost_diagram(series_id: str):
    try:
        return _service.build_frost_diagram(series_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.post("/pairwise", response_model=PairwisePotentialResponse)
async def compute_pairwise_couple(req: PairwisePotentialRequest):
    try:
        return _service.compute_pairwise_potential(req)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
