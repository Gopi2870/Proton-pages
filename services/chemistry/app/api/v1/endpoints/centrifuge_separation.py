from fastapi import APIRouter

from app.schemas.centrifuge_separation import CentrifugeRequest, CentrifugeResponse
from app.services.centrifuge_separation_service import CentrifugeSeparationService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=CentrifugeResponse,
    summary="Simulate Tubular-Bowl Centrifugal Separation (Sigma Factor)",
)
def simulate_centrifuge(payload: CentrifugeRequest) -> CentrifugeResponse:
    return CentrifugeSeparationService.simulate(payload)
