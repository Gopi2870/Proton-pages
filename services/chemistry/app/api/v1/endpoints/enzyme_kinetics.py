"""
API Endpoints for Enzyme Catalysis, Inhibition & Allosteric Kinetics.
"""
from typing import List
from fastapi import APIRouter, HTTPException

from services.chemistry.app.schemas.enzyme_kinetics import (
    EnzymeKineticsRequest,
    EnzymeKineticsResponse,
    EnzymePresetSpec,
)
from services.chemistry.app.services.enzyme_kinetics_service import EnzymeKineticsService

router = APIRouter(prefix="/enzymes", tags=["Biochemistry & Enzyme Kinetics"])
_service = EnzymeKineticsService()


@router.get("/presets", response_model=List[EnzymePresetSpec])
async def list_enzyme_presets():
    return _service.list_presets()


@router.post("/simulate", response_model=EnzymeKineticsResponse)
async def simulate_enzyme_kinetics(req: EnzymeKineticsRequest):
    try:
        return _service.simulate(req)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
