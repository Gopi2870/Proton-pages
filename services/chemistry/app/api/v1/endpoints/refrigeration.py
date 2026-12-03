from fastapi import APIRouter
from services.chemistry.app.schemas.refrigeration import (
    RefrigerationRequest,
    RefrigerationResponse,
)
from services.chemistry.app.services.refrigeration_service import RefrigerationService

router = APIRouter()


@router.post("/simulate", response_model=RefrigerationResponse)
def simulate_refrigeration(req: RefrigerationRequest) -> RefrigerationResponse:
    return RefrigerationService.simulate(req)
