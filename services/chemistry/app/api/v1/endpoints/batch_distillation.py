from fastapi import APIRouter
from services.chemistry.app.schemas.batch_distillation import (
    BatchDistillationRequest,
    BatchDistillationResponse,
)
from services.chemistry.app.services.batch_distillation_service import BatchDistillationService

router = APIRouter()


@router.post("/simulate", response_model=BatchDistillationResponse)
def simulate_batch_distillation(req: BatchDistillationRequest) -> BatchDistillationResponse:
    return BatchDistillationService.simulate(req)
