from fastapi import APIRouter

from app.schemas.pipe_flow import PipeFlowRequest, PipeFlowResponse
from app.services.pipe_flow_service import PipeFlowService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=PipeFlowResponse,
    summary="Simulate Pipe Flow & Darcy-Weisbach Friction",
)
def simulate_pipe_flow(payload: PipeFlowRequest) -> PipeFlowResponse:
    return PipeFlowService.simulate(payload)
