from fastapi import APIRouter
from services.chemistry.app.schemas.leaching import LeachingRequest, LeachingResponse
from services.chemistry.app.services.leaching_service import LeachingService

router = APIRouter()


@router.post("/simulate", response_model=LeachingResponse)
def simulate_leaching(req: LeachingRequest) -> LeachingResponse:
    return LeachingService.simulate(req)
