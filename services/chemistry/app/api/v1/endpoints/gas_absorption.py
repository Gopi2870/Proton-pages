from fastapi import APIRouter

from app.schemas.gas_absorption import GasAbsorptionRequest, GasAbsorptionResponse
from app.services.gas_absorption_service import GasAbsorptionService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=GasAbsorptionResponse,
    summary="Simulate Packed-Column Gas Absorption (Colburn HTU / NTU)",
)
def simulate_gas_absorption(payload: GasAbsorptionRequest) -> GasAbsorptionResponse:
    return GasAbsorptionService.simulate(payload)
