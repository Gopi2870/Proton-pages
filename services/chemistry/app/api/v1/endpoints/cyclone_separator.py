from fastapi import APIRouter

from app.schemas.cyclone_separator import (
    CycloneSeparatorRequest,
    CycloneSeparatorResponse,
)
from app.services.cyclone_separator_service import CycloneSeparatorService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=CycloneSeparatorResponse,
    summary="Simulate Cyclone Separator (Lapple Cut-Diameter & Grade Efficiency)",
)
def simulate_cyclone_separator(
    payload: CycloneSeparatorRequest,
) -> CycloneSeparatorResponse:
    return CycloneSeparatorService.simulate(payload)
