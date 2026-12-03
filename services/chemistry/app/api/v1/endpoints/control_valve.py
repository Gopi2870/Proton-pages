from fastapi import APIRouter
from services.chemistry.app.schemas.control_valve import (
    ControlValveRequest,
    ControlValveResponse,
)
from services.chemistry.app.services.control_valve_service import ControlValveService

router = APIRouter()


@router.post("/simulate", response_model=ControlValveResponse)
def simulate_control_valve(req: ControlValveRequest) -> ControlValveResponse:
    return ControlValveService.simulate(req)
