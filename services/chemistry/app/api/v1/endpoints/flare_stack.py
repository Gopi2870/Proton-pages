from fastapi import APIRouter
from services.chemistry.app.schemas.flare_stack import (
    FlareStackRequest,
    FlareStackResponse,
)
from services.chemistry.app.services.flare_stack_service import FlareStackService

router = APIRouter()


@router.post("/simulate", response_model=FlareStackResponse)
def simulate_flare_stack(req: FlareStackRequest) -> FlareStackResponse:
    return FlareStackService.simulate(req)
