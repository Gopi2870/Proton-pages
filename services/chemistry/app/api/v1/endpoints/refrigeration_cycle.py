from fastapi import APIRouter

from app.schemas.refrigeration_cycle import (
    RefrigerationCycleRequest,
    RefrigerationCycleResponse,
)
from app.services.refrigeration_cycle_service import RefrigerationCycleService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=RefrigerationCycleResponse,
    summary="Simulate Vapor-Compression Refrigeration & COP",
)
def simulate_refrigeration_cycle(
    payload: RefrigerationCycleRequest,
) -> RefrigerationCycleResponse:
    return RefrigerationCycleService.simulate(payload)
