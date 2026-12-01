"""
API Endpoints for Chemical Reactor Engineering (CSTR / PFR Levenspiel Sizing).
"""
from typing import List
from fastapi import APIRouter, HTTPException

from services.chemistry.app.schemas.reactor_design import (
    ReactorDesignRequest,
    ReactorDesignResponse,
    ReactorPresetSpec,
)
from services.chemistry.app.services.reactor_design_service import ReactorDesignService

router = APIRouter(prefix="/reactors", tags=["Chemical Reactor Design"])
_service = ReactorDesignService()


@router.get("/presets", response_model=List[ReactorPresetSpec])
async def list_reactor_presets():
    return _service.list_presets()


@router.post("/design", response_model=ReactorDesignResponse)
async def size_cstr_and_pfr_reactors(req: ReactorDesignRequest):
    try:
        return _service.design_reactors(req)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
