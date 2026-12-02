from fastapi import APIRouter
from services.chemistry.app.schemas.cyclone import CycloneRequest, CycloneResponse
from services.chemistry.app.services.cyclone_service import CycloneService

router = APIRouter()


@router.post("/simulate", response_model=CycloneResponse)
def simulate_cyclone(req: CycloneRequest) -> CycloneResponse:
    return CycloneService.simulate(req)
