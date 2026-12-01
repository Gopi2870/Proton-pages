"""
FastAPI Endpoints for Physical Chemistry Reference Handbook (pKa, Redox, Thermochemistry, Solvents).
Mounted at /api/v1/chemistry/handbook
"""
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query, status

from services.chemistry.app.schemas.reference_handbook import (
    PkaEntry,
    RedoxCellPairRequest,
    RedoxCellPairResponse,
    RedoxHalfCellEntry,
    SolventEntry,
    ThermochemEntry,
)
from services.chemistry.app.services.reference_handbook_service import ReferenceHandbookService

router = APIRouter(prefix="/handbook", tags=["Quantitative Chemistry Reference Handbook"])
service = ReferenceHandbookService()


@router.get("/pka", response_model=List[PkaEntry])
def get_pka_table(search: Optional[str] = Query(None)):
    return service.list_pka(search=search)


@router.get("/redox", response_model=List[RedoxHalfCellEntry])
def get_redox_table(search: Optional[str] = Query(None)):
    return service.list_redox(search=search)


@router.get("/thermochem", response_model=List[ThermochemEntry])
def get_thermochem_table(search: Optional[str] = Query(None)):
    return service.list_thermochem(search=search)


@router.get("/solvents", response_model=List[SolventEntry])
def get_solvents_table(search: Optional[str] = Query(None)):
    return service.list_solvents(search=search)


@router.post("/redox-pair", response_model=RedoxCellPairResponse)
def pair_redox_half_cells(payload: RedoxCellPairRequest):
    try:
        return service.compute_redox_cell(payload)
    except KeyError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
