from fastapi import APIRouter

from app.schemas.tray_dryer import TrayDryerRequest, TrayDryerResponse
from app.services.tray_dryer_service import TrayDryerService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=TrayDryerResponse,
    summary="Simulate Tray Dryer & Constant/Falling-Rate Drying Kinetics",
)
def simulate_tray_dryer(payload: TrayDryerRequest) -> TrayDryerResponse:
    return TrayDryerService.simulate(payload)
