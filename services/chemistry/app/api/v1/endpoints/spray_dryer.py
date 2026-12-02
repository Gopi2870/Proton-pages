from fastapi import APIRouter

from app.schemas.spray_dryer import SprayDryerRequest, SprayDryerResponse
from app.services.spray_dryer_service import SprayDryerService

router = APIRouter()


@router.post("/simulate", response_model=SprayDryerResponse, summary="Simulate Spray Dryer")
def simulate_spray_dryer(payload: SprayDryerRequest) -> SprayDryerResponse:
    return SprayDryerService.simulate(payload)
