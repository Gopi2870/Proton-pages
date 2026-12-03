from fastapi import APIRouter
from services.chemistry.app.schemas.baghouse import BaghouseRequest, BaghouseResponse
from services.chemistry.app.services.baghouse_service import BaghouseService

router = APIRouter()


@router.post("/simulate", response_model=BaghouseResponse)
def simulate_baghouse(req: BaghouseRequest) -> BaghouseResponse:
    return BaghouseService.simulate(req)
