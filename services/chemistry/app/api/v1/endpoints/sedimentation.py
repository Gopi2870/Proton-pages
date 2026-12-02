from fastapi import APIRouter

from app.schemas.sedimentation import SedimentationRequest, SedimentationResponse
from app.services.sedimentation_service import SedimentationService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=SedimentationResponse,
    summary="Simulate Gravity Sedimentation & Thickener Design",
)
def simulate_sedimentation(payload: SedimentationRequest) -> SedimentationResponse:
    return SedimentationService.simulate(payload)
