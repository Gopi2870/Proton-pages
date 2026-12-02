from fastapi import APIRouter

from app.schemas.rankine_cycle import RankineCycleRequest, RankineCycleResponse
from app.services.rankine_cycle_service import RankineCycleService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=RankineCycleResponse,
    summary="Simulate Steam Rankine Power Cycle",
)
def simulate_rankine_cycle(payload: RankineCycleRequest) -> RankineCycleResponse:
    return RankineCycleService.simulate(payload)
