from fastapi import APIRouter

from app.schemas.evaporator_design import EvaporatorRequest, EvaporatorResponse
from app.services.evaporator_design_service import EvaporatorDesignService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=EvaporatorResponse,
    summary="Simulate Multiple-Effect Evaporator & Steam Economy",
)
def simulate_evaporator(payload: EvaporatorRequest) -> EvaporatorResponse:
    return EvaporatorDesignService.simulate(payload)
