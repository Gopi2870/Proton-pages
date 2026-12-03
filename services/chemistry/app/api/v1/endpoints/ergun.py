from fastapi import APIRouter
from services.chemistry.app.schemas.ergun import ErgunRequest, ErgunResponse
from services.chemistry.app.services.ergun_service import ErgunService

router = APIRouter()


@router.post("/simulate", response_model=ErgunResponse)
def simulate_ergun(req: ErgunRequest) -> ErgunResponse:
    return ErgunService.simulate(req)
