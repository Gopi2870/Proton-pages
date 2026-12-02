from fastapi import APIRouter

from app.schemas.joule_thomson import JouleThomsonRequest, JouleThomsonResponse
from app.services.joule_thomson_service import JouleThomsonService

router = APIRouter()


@router.post("/simulate", response_model=JouleThomsonResponse, summary="Simulate Joule-Thomson Expansion")
def simulate_joule_thomson(payload: JouleThomsonRequest) -> JouleThomsonResponse:
    return JouleThomsonService.simulate(payload)
