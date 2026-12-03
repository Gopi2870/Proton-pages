from fastapi import APIRouter
from services.chemistry.app.schemas.npsh import NpshRequest, NpshResponse
from services.chemistry.app.services.npsh_service import NpshService

router = APIRouter()


@router.post("/simulate", response_model=NpshResponse)
def simulate_npsh(req: NpshRequest) -> NpshResponse:
    return NpshService.simulate(req)
