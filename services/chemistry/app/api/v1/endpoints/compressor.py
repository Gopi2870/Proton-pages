from fastapi import APIRouter
from services.chemistry.app.schemas.compressor import CompressorRequest, CompressorResponse
from services.chemistry.app.services.compressor_service import CompressorService

router = APIRouter()


@router.post("/simulate", response_model=CompressorResponse)
def simulate_compressor(req: CompressorRequest) -> CompressorResponse:
    return CompressorService.simulate(req)
