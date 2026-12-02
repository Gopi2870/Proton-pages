"""
API Endpoints for X-Ray Powder Diffraction & Bragg's Law Indexing.
"""
from fastapi import APIRouter, HTTPException
from services.chemistry.app.models.xrd_diffraction import XrdSimulationRequest
from services.chemistry.app.schemas.xrd_diffraction import (
    XrdCrystalsListResponse,
    XrdSimulateApiResponse,
)
from services.chemistry.app.services.xrd_diffraction_service import XrdDiffractionService

router = APIRouter()
_service = XrdDiffractionService()


@router.get("/crystals", response_model=XrdCrystalsListResponse)
def list_xrd_crystals() -> XrdCrystalsListResponse:
    return XrdCrystalsListResponse(crystals=_service.list_crystals())


@router.post("/simulate", response_model=XrdSimulateApiResponse)
def simulate_xrd(req: XrdSimulationRequest) -> XrdSimulateApiResponse:
    try:
        res = _service.simulate(req)
        return XrdSimulateApiResponse(**res.model_dump())
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
