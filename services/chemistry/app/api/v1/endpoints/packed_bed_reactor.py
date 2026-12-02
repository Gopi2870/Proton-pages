from fastapi import APIRouter

from app.schemas.packed_bed_reactor import PackedBedRequest, PackedBedResponse
from app.services.packed_bed_reactor_service import PackedBedReactorService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=PackedBedResponse,
    summary="Simulate Packed-Bed Catalytic Reactor (Ergun, Thiele, Weisz-Prater)",
)
def simulate_packed_bed_reactor(payload: PackedBedRequest) -> PackedBedResponse:
    return PackedBedReactorService.simulate(payload)
