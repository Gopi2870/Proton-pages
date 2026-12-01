"""
API Endpoints for Asymmetric Catalysis Eyring Selectivity & Chiral HPLC Simulator.
"""
from typing import List
from fastapi import APIRouter, HTTPException

from services.chemistry.app.schemas.asymmetric_catalysis import (
    AsymmetricAnalysisRequest,
    AsymmetricAnalysisResponse,
    AsymmetricCatalystSpec,
)
from services.chemistry.app.services.asymmetric_catalysis_service import (
    AsymmetricCatalysisService,
)

router = APIRouter(prefix="/asymmetric-catalysis", tags=["Asymmetric Catalysis & Chiral HPLC"])
_service = AsymmetricCatalysisService()


@router.get("/catalysts", response_model=List[AsymmetricCatalystSpec])
async def list_asymmetric_catalysts():
    return _service.list_catalysts()


@router.post("/analyze", response_model=AsymmetricAnalysisResponse)
async def analyze_asymmetric_catalysis(req: AsymmetricAnalysisRequest):
    try:
        return _service.analyze(req)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
