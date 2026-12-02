from fastapi import APIRouter

from app.schemas.cooling_tower import CoolingTowerRequest, CoolingTowerResponse
from app.services.cooling_tower_service import CoolingTowerService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=CoolingTowerResponse,
    summary="Simulate Cooling Tower Psychrometrics & Merkel NTU",
)
def simulate_cooling_tower(payload: CoolingTowerRequest) -> CoolingTowerResponse:
    return CoolingTowerService.simulate(payload)
