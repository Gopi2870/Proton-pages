from fastapi import APIRouter
from services.chemistry.app.schemas.flotation import FlotationRequest, FlotationResponse
from services.chemistry.app.services.flotation_service import FlotationService

router = APIRouter()


@router.post("/simulate", response_model=FlotationResponse)
def simulate_flotation(req: FlotationRequest) -> FlotationResponse:
    return FlotationService.simulate(req)
