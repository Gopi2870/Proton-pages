"""
API Endpoints for Semiconductor Photovoltaics & Shockley-Queisser Detailed Balance.
"""
from typing import List
from fastapi import APIRouter, HTTPException

from services.chemistry.app.schemas.photovoltaics import (
    PvMaterialSpec,
    PvSimulationRequest,
    PvSimulationResponse,
)
from services.chemistry.app.services.photovoltaics_service import PhotovoltaicsService

router = APIRouter(prefix="/photovoltaics", tags=["Materials Chemistry & Photovoltaics"])
_service = PhotovoltaicsService()


@router.get("/materials", response_model=List[PvMaterialSpec])
async def list_pv_materials():
    return _service.list_materials()


@router.post("/simulate", response_model=PvSimulationResponse)
async def simulate_solar_cell(req: PvSimulationRequest):
    try:
        return _service.simulate(req)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
