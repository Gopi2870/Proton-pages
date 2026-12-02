from fastapi import APIRouter

from app.schemas.liquid_extraction import (
    LiquidExtractionRequest,
    LiquidExtractionResponse,
)
from app.services.liquid_extraction_service import LiquidExtractionService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=LiquidExtractionResponse,
    summary="Simulate Counter-Current Liquid-Liquid Extraction (Kremser)",
)
def simulate_liquid_extraction(
    payload: LiquidExtractionRequest,
) -> LiquidExtractionResponse:
    return LiquidExtractionService.simulate(payload)
