"""
API Endpoints for Green Chemistry Sustainability Metrics & CHEM21 Solvent Selection.
"""
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query

from services.chemistry.app.schemas.green_chemistry import (
    GreenMetricsRequest,
    GreenMetricsResponse,
    GreenProcessBenchmark,
    GreenSolventProfile,
)
from services.chemistry.app.services.green_chemistry_service import GreenChemistryService

router = APIRouter(prefix="/green-chemistry", tags=["Green Chemistry & Sustainability"])
_service = GreenChemistryService()


@router.get("/solvents", response_model=List[GreenSolventProfile])
async def list_green_solvents(tier: Optional[str] = Query(None)):
    return _service.list_solvents(tier)


@router.get("/benchmarks", response_model=List[GreenProcessBenchmark])
async def list_green_process_benchmarks():
    return _service.list_benchmarks()


@router.post("/evaluate", response_model=GreenMetricsResponse)
async def evaluate_green_chemistry_process(req: GreenMetricsRequest):
    try:
        return _service.evaluate_process(req)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
