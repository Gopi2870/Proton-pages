"""
API Endpoints for Electrochemical Impedance Spectroscopy (EIS).
"""
from fastapi import APIRouter
from services.chemistry.app.models.eis_impedance import EisSimulationRequest
from services.chemistry.app.schemas.eis_impedance import EisSimulateApiResponse
from services.chemistry.app.services.eis_impedance_service import EisImpedanceService

router = APIRouter()
_service = EisImpedanceService()


@router.post("/simulate", response_model=EisSimulateApiResponse)
def simulate_eis(req: EisSimulationRequest) -> EisSimulateApiResponse:
    res = _service.simulate(req)
    return EisSimulateApiResponse(**res.model_dump())
