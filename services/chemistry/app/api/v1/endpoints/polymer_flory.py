"""
API Endpoints for Polymer Molecular Weight Distributions & Flory-Huggins Thermodynamics.
"""
from fastapi import APIRouter, HTTPException
from services.chemistry.app.models.polymer_flory import FloryHugginsRequest
from services.chemistry.app.schemas.polymer_flory import (
    FloryHugginsAnalyzeResponse,
    PolymerSystemsListResponse,
)
from services.chemistry.app.services.polymer_flory_service import PolymerFloryService

router = APIRouter()
_service = PolymerFloryService()


@router.get("/systems", response_model=PolymerSystemsListResponse)
def list_polymer_systems() -> PolymerSystemsListResponse:
    return PolymerSystemsListResponse(systems=_service.list_systems())


@router.post("/analyze", response_model=FloryHugginsAnalyzeResponse)
def analyze_polymer_flory(req: FloryHugginsRequest) -> FloryHugginsAnalyzeResponse:
    try:
        res = _service.analyze(req)
        return FloryHugginsAnalyzeResponse(**res.model_dump())
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
