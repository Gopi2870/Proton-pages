from fastapi import APIRouter

from app.schemas.process_control import ProcessControlRequest, ProcessControlResponse
from app.services.process_control_service import ProcessControlService

router = APIRouter()


@router.post(
    "/simulate",
    response_model=ProcessControlResponse,
    summary="Simulate FOPDT Process Control & PID Loop Tuning",
)
def simulate_process_control(payload: ProcessControlRequest) -> ProcessControlResponse:
    return ProcessControlService.simulate(payload)
