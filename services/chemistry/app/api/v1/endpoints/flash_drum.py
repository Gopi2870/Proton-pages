from fastapi import APIRouter

from app.schemas.flash_drum import FlashDrumRequest, FlashDrumResponse
from app.services.flash_drum_service import FlashDrumService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=FlashDrumResponse,
    summary="Simulate Isothermal Flash Drum (Rachford-Rice VLE)",
)
def simulate_flash_drum(payload: FlashDrumRequest) -> FlashDrumResponse:
    return FlashDrumService.simulate(payload)
