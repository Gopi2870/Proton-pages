from fastapi import APIRouter

from app.schemas.membrane_separation import (
    MembraneSeparationRequest,
    MembraneSeparationResponse,
)
from app.services.membrane_separation_service import MembraneSeparationService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=MembraneSeparationResponse,
    summary="Simulate Membrane Separation (Gas Permeation & Reverse Osmosis)",
)
def simulate_membrane_separation(
    payload: MembraneSeparationRequest,
) -> MembraneSeparationResponse:
    return MembraneSeparationService.simulate(payload)
