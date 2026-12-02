"""
API Endpoints for Inorganic Mineralogy Atlas & Kapustinskii Lattice Calculator.
"""
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query

from services.chemistry.app.schemas.mineralogy_lattice import (
    LatticeEnergyRequest,
    LatticeEnergyResponse,
    MineralLatticeEntry,
    ShannonIonSpec,
)
from services.chemistry.app.services.mineralogy_lattice_service import (
    MineralogyLatticeService,
)

router = APIRouter(prefix="/mineralogy", tags=["Inorganic Mineralogy & Crystal Lattices"])
_service = MineralogyLatticeService()


@router.get("/minerals", response_model=List[MineralLatticeEntry])
async def list_mineral_lattices(search: Optional[str] = Query(None)):
    return _service.list_minerals(search)


@router.get("/ions", response_model=List[ShannonIonSpec])
async def list_shannon_ions():
    return _service.list_ions()


@router.post("/kapustinskii", response_model=LatticeEnergyResponse)
async def compute_kapustinskii_lattice(req: LatticeEnergyRequest):
    try:
        return _service.compute_lattice(req)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
