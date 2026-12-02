from fastapi import APIRouter

from app.schemas.gas_compressor import GasCompressorRequest, GasCompressorResponse
from app.services.gas_compressor_service import GasCompressorService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=GasCompressorResponse,
    summary="Simulate Isentropic & Multistage Gas Compressor",
)
def simulate_gas_compressor(payload: GasCompressorRequest) -> GasCompressorResponse:
    return GasCompressorService.simulate(payload)
