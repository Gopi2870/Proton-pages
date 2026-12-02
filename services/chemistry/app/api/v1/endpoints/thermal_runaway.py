from fastapi import APIRouter

from app.schemas.thermal_runaway import ThermalRunawayRequest, ThermalRunawayResponse
from app.services.thermal_runaway_service import ThermalRunawayService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=ThermalRunawayResponse,
    summary="Simulate Semenov Thermal Runaway & Reactor Safety",
)
def simulate_thermal_runaway(payload: ThermalRunawayRequest) -> ThermalRunawayResponse:
    return ThermalRunawayService.simulate(payload)
