from fastapi import APIRouter
from services.chemistry.app.schemas.pipe_friction import (
    PipeFrictionRequest,
    PipeFrictionResponse,
)
from services.chemistry.app.services.pipe_friction_service import PipeFrictionService

router = APIRouter()


@router.post("/simulate", response_model=PipeFrictionResponse)
def simulate_pipe_friction(req: PipeFrictionRequest) -> PipeFrictionResponse:
    return PipeFrictionService.simulate(req)
