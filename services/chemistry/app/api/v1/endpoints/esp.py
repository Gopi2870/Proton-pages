from fastapi import APIRouter
from services.chemistry.app.schemas.esp import EspRequest, EspResponse
from services.chemistry.app.services.esp_service import EspService

router = APIRouter()


@router.post("/simulate", response_model=EspResponse)
def simulate_esp(req: EspRequest) -> EspResponse:
    return EspService.simulate(req)
