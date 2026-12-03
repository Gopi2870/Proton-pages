from fastapi import APIRouter
from services.chemistry.app.schemas.steam_turbine import (
    SteamTurbineRequest,
    SteamTurbineResponse,
)
from services.chemistry.app.services.steam_turbine_service import SteamTurbineService

router = APIRouter()


@router.post("/simulate", response_model=SteamTurbineResponse)
def simulate_steam_turbine(req: SteamTurbineRequest) -> SteamTurbineResponse:
    return SteamTurbineService.simulate(req)
