from fastapi import APIRouter
from services.chemistry.app.schemas.belt_conveyor import (
    BeltConveyorRequest,
    BeltConveyorResponse,
)
from services.chemistry.app.services.belt_conveyor_service import BeltConveyorService

router = APIRouter()


@router.post("/simulate", response_model=BeltConveyorResponse)
def simulate_belt_conveyor(req: BeltConveyorRequest) -> BeltConveyorResponse:
    return BeltConveyorService.simulate(req)
