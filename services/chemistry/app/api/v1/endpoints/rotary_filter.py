from fastapi import APIRouter
from services.chemistry.app.schemas.rotary_filter import RotaryFilterRequest, RotaryFilterResponse
from services.chemistry.app.services.rotary_filter_service import RotaryFilterService

router = APIRouter()


@router.post("/simulate", response_model=RotaryFilterResponse)
def simulate_rotary_filter(req: RotaryFilterRequest) -> RotaryFilterResponse:
    return RotaryFilterService.simulate(req)
