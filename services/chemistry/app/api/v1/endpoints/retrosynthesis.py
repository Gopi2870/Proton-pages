"""
API Endpoints for Organic Retrosynthesis Planner & Protecting Group Compatibility Matrix.
"""
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query

from services.chemistry.app.schemas.retrosynthesis import (
    DisconnectionTransform,
    ProtectingGroupCheckRequest,
    ProtectingGroupCheckResponse,
    ProtectingGroupEntry,
    SynthesisTargetDetail,
    SynthesisTargetSummary,
)
from services.chemistry.app.services.retrosynthesis_service import RetrosynthesisService

router = APIRouter(prefix="/retrosynthesis", tags=["Retrosynthesis & Organic Synthesis"])
_service = RetrosynthesisService()


@router.get("/transforms", response_model=List[DisconnectionTransform])
async def list_disconnection_transforms(category: Optional[str] = Query(None)):
    return _service.list_transforms(category)


@router.get("/protecting-groups", response_model=List[ProtectingGroupEntry])
async def list_protecting_groups():
    return _service.list_protecting_groups()


@router.get("/targets", response_model=List[SynthesisTargetSummary])
async def list_synthesis_targets(search: Optional[str] = Query(None)):
    return _service.list_targets(search)


@router.get("/targets/{target_id}", response_model=SynthesisTargetDetail)
async def get_synthesis_target(target_id: str):
    try:
        return _service.get_target_detail(target_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.post("/protecting-groups/check", response_model=ProtectingGroupCheckResponse)
async def check_protecting_group_compatibility(req: ProtectingGroupCheckRequest):
    try:
        return _service.check_protecting_group(req)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
