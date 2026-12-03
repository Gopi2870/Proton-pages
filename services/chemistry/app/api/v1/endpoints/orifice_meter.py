from fastapi import APIRouter
from services.chemistry.app.schemas.orifice_meter import (
    OrificeMeterRequest,
    OrificeMeterResponse,
)
from services.chemistry.app.services.orifice_meter_service import OrificeMeterService

router = APIRouter()


@router.post("/simulate", response_model=OrificeMeterResponse)
def simulate_orifice_meter(req: OrificeMeterRequest) -> OrificeMeterResponse:
    return OrificeMeterService.simulate(req)
