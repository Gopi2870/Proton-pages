from fastapi import APIRouter

from app.schemas.bioreactor_monod import BioreactorMonodRequest, BioreactorMonodResponse
from app.services.bioreactor_monod_service import BioreactorMonodService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=BioreactorMonodResponse,
    summary="Simulate Chemostat Bioreactor & Monod Kinetics",
)
def simulate_bioreactor_monod(payload: BioreactorMonodRequest) -> BioreactorMonodResponse:
    return BioreactorMonodService.simulate(payload)
