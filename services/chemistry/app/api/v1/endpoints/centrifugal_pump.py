from fastapi import APIRouter
from services.chemistry.app.schemas.centrifugal_pump import (
    CentrifugalPumpRequest,
    CentrifugalPumpResponse,
)
from services.chemistry.app.services.centrifugal_pump_service import CentrifugalPumpService

router = APIRouter()


@router.post("/simulate", response_model=CentrifugalPumpResponse)
def simulate_centrifugal_pump(req: CentrifugalPumpRequest) -> CentrifugalPumpResponse:
    return CentrifugalPumpService.simulate(req)
