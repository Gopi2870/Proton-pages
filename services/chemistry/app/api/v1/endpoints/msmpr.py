from fastapi import APIRouter
from services.chemistry.app.schemas.msmpr import MsmprRequest, MsmprResponse
from services.chemistry.app.services.msmpr_service import MsmprService

router = APIRouter()


@router.post("/simulate", response_model=MsmprResponse)
def simulate_msmpr(req: MsmprRequest) -> MsmprResponse:
    return MsmprService.simulate(req)
