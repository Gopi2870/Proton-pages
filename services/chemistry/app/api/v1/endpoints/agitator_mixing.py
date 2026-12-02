from fastapi import APIRouter

from app.schemas.agitator_mixing import AgitatorMixingRequest, AgitatorMixingResponse
from app.services.agitator_mixing_service import AgitatorMixingService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=AgitatorMixingResponse,
    summary="Simulate Stirred-Tank Mixing & Rushton Turbine Scale-Up",
)
def simulate_agitator_mixing(payload: AgitatorMixingRequest) -> AgitatorMixingResponse:
    return AgitatorMixingService.simulate(payload)
