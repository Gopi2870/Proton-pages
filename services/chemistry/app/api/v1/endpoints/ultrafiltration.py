from fastapi import APIRouter
from services.chemistry.app.schemas.ultrafiltration import UltrafiltrationRequest, UltrafiltrationResponse
from services.chemistry.app.services.ultrafiltration_service import UltrafiltrationService

router = APIRouter()


@router.post("/simulate", response_model=UltrafiltrationResponse)
def simulate_ultrafiltration(req: UltrafiltrationRequest) -> UltrafiltrationResponse:
    return UltrafiltrationService.simulate(req)
