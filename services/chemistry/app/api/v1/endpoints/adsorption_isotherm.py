"""
API Endpoints for Adsorption Isotherms.
"""
from fastapi import APIRouter
from services.chemistry.app.models.adsorption_isotherm import AdsorptionRequest
from services.chemistry.app.schemas.adsorption_isotherm import AdsorptionSimulateApiResponse
from services.chemistry.app.services.adsorption_isotherm_service import AdsorptionIsothermService

router = APIRouter()
_service = AdsorptionIsothermService()


@router.post("/simulate", response_model=AdsorptionSimulateApiResponse)
def simulate_adsorption(req: AdsorptionRequest) -> AdsorptionSimulateApiResponse:
    res = _service.simulate(req)
    return AdsorptionSimulateApiResponse(**res.model_dump())
