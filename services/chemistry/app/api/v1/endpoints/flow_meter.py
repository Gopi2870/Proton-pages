from fastapi import APIRouter

from app.schemas.flow_meter import FlowMeterRequest, FlowMeterResponse
from app.services.flow_meter_service import FlowMeterService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=FlowMeterResponse,
    summary="Simulate Orifice & Venturi Differential Pressure Flowmeter",
)
def simulate_flow_meter(payload: FlowMeterRequest) -> FlowMeterResponse:
    return FlowMeterService.simulate(payload)
