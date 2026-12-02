from fastapi import APIRouter

from app.schemas.fluidized_bed import FluidizedBedRequest, FluidizedBedResponse
from app.services.fluidized_bed_service import FluidizedBedService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=FluidizedBedResponse,
    summary="Simulate Fluidized Bed Hydrodynamics & Minimum Fluidization",
)
def simulate_fluidized_bed(payload: FluidizedBedRequest) -> FluidizedBedResponse:
    return FluidizedBedService.simulate(payload)
