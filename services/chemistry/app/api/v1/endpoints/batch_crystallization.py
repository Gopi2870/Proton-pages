from fastapi import APIRouter

from app.schemas.batch_crystallization import (
    BatchCrystallizationRequest,
    BatchCrystallizationResponse,
)
from app.services.batch_crystallization_service import BatchCrystallizationService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=BatchCrystallizationResponse,
    summary="Simulate Batch Cooling Crystallization & Population Balance",
)
def simulate_batch_crystallization(
    payload: BatchCrystallizationRequest,
) -> BatchCrystallizationResponse:
    return BatchCrystallizationService.simulate(payload)
