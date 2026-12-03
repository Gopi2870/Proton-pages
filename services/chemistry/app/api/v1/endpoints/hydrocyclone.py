from fastapi import APIRouter
from services.chemistry.app.schemas.hydrocyclone import (
    HydrocycloneRequest,
    HydrocycloneResponse,
)
from services.chemistry.app.services.hydrocyclone_service import HydrocycloneService

router = APIRouter()


@router.post("/simulate", response_model=HydrocycloneResponse)
def simulate_hydrocyclone(req: HydrocycloneRequest) -> HydrocycloneResponse:
    return HydrocycloneService.simulate(req)
