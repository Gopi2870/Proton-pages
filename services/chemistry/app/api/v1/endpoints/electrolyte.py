"""
API Endpoints for Electrolyte Activity & Debye-Huckel Conductivity Modeling.
"""
from typing import List
from fastapi import APIRouter, HTTPException

from services.chemistry.app.schemas.electrolyte import (
    AqueousIonSpec,
    ElectrolyteAnalysisRequest,
    ElectrolyteAnalysisResponse,
    ElectrolyteSaltSpec,
)
from services.chemistry.app.services.electrolyte_service import ElectrolyteService

router = APIRouter(prefix="/electrolytes", tags=["Electrolyte Thermodynamics & Conductivity"])
_service = ElectrolyteService()


@router.get("/ions", response_model=List[AqueousIonSpec])
async def list_aqueous_ions():
    return _service.list_ions()


@router.get("/salts", response_model=List[ElectrolyteSaltSpec])
async def list_electrolyte_salts():
    return _service.list_salts()


@router.post("/analyze", response_model=ElectrolyteAnalysisResponse)
async def analyze_electrolyte_solution(req: ElectrolyteAnalysisRequest):
    try:
        return _service.analyze_solution(req)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
