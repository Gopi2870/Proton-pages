from fastapi import APIRouter
from services.chemistry.app.schemas.cooling_tower import CoolingTowerRequest, CoolingTowerResponse
from services.chemistry.app.services.cooling_tower_service import CoolingTowerService

router = APIRouter()


@router.post("/simulate", response_model=CoolingTowerResponse)
def simulate_cooling_tower(req: CoolingTowerRequest) -> CoolingTowerResponse:
    return CoolingTowerService.simulate(req)
