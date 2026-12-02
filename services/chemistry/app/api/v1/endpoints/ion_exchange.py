from fastapi import APIRouter

from app.schemas.ion_exchange import IonExchangeRequest, IonExchangeResponse
from app.services.ion_exchange_service import IonExchangeService

router = APIRouter()


@router.post("/simulate", response_model=IonExchangeResponse, summary="Simulate Ion-Exchange Breakthrough")
def simulate_ion_exchange(payload: IonExchangeRequest) -> IonExchangeResponse:
    return IonExchangeService.simulate(payload)
