"""
API Endpoints for Complexometric EDTA Chelometry & pM Titration Modeling.
"""
from typing import List
from fastapi import APIRouter, HTTPException

from services.chemistry.app.schemas.edta_chelometry import (
    EdtaTitrationRequest,
    EdtaTitrationResponse,
    MetalEdtaSpec,
)
from services.chemistry.app.services.edta_chelometry_service import EdtaChelometryService

router = APIRouter(prefix="/chelometry", tags=["Analytical Chemistry & EDTA Chelometry"])
_service = EdtaChelometryService()


@router.get("/metals", response_model=List[MetalEdtaSpec])
async def list_metal_edta_complexes():
    return _service.list_metals()


@router.post("/simulate", response_model=EdtaTitrationResponse)
async def simulate_edta_titration(req: EdtaTitrationRequest):
    try:
        return _service.simulate_titration(req)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
