from fastapi import APIRouter

from app.schemas.combustion_flame import (
    CombustionFlameRequest,
    CombustionFlameResponse,
)
from app.services.combustion_flame_service import CombustionFlameService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=CombustionFlameResponse,
    summary="Simulate Adiabatic Flame Temperature & Combustion Stoichiometry",
)
def simulate_combustion_flame(
    payload: CombustionFlameRequest,
) -> CombustionFlameResponse:
    return CombustionFlameService.simulate(payload)
