"""
API Endpoints for Binary Fractional Distillation & McCabe-Thiele VLE Column Design.
"""
from typing import List
from fastapi import APIRouter, HTTPException

from services.chemistry.app.schemas.distillation import (
    AntoineComponentSpec,
    BinaryColumnPreset,
    DistillationDesignRequest,
    DistillationDesignResponse,
)
from services.chemistry.app.services.distillation_service import DistillationService

router = APIRouter(prefix="/distillation", tags=["Separation & Fractional Distillation"])
_service = DistillationService()


@router.get("/components", response_model=List[AntoineComponentSpec])
async def list_antoine_components():
    return _service.list_components()


@router.get("/presets", response_model=List[BinaryColumnPreset])
async def list_column_presets():
    return _service.list_presets()


@router.post("/mccabe-thiele", response_model=DistillationDesignResponse)
async def design_mccabe_thiele_column(req: DistillationDesignRequest):
    try:
        return _service.design_column(req)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
