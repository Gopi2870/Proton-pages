from fastapi import APIRouter
from services.chemistry.app.schemas.boiler import BoilerRequest, BoilerResponse
from services.chemistry.app.services.boiler_service import BoilerService

router = APIRouter()


@router.post("/simulate", response_model=BoilerResponse)
def simulate_boiler(req: BoilerRequest) -> BoilerResponse:
    return BoilerService.simulate(req)
