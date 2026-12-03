from fastapi import APIRouter
from services.chemistry.app.schemas.scrubber import ScrubberRequest, ScrubberResponse
from services.chemistry.app.services.scrubber_service import ScrubberService

router = APIRouter()


@router.post("/simulate", response_model=ScrubberResponse)
def simulate_scrubber(req: ScrubberRequest) -> ScrubberResponse:
    return ScrubberService.simulate(req)
