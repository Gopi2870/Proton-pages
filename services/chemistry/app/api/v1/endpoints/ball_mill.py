from fastapi import APIRouter
from services.chemistry.app.schemas.ball_mill import BallMillRequest, BallMillResponse
from services.chemistry.app.services.ball_mill_service import BallMillService

router = APIRouter()


@router.post("/simulate", response_model=BallMillResponse)
def simulate_ball_mill(req: BallMillRequest) -> BallMillResponse:
    return BallMillService.simulate(req)
