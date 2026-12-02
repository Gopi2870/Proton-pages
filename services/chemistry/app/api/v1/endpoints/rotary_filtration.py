from fastapi import APIRouter

from app.schemas.rotary_filtration import (
    RotaryFiltrationRequest,
    RotaryFiltrationResponse,
)
from app.services.rotary_filtration_service import RotaryFiltrationService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=RotaryFiltrationResponse,
    summary="Simulate Constant-Pressure & Rotary Drum Filtration",
)
def simulate_rotary_filtration(
    payload: RotaryFiltrationRequest,
) -> RotaryFiltrationResponse:
    return RotaryFiltrationService.simulate(payload)
