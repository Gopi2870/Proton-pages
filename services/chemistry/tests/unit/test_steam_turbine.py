from services.chemistry.app.models.steam_turbine import SteamTurbineRequest
from services.chemistry.app.services.steam_turbine_service import SteamTurbineService


def test_steam_turbine_rankine():
    res = SteamTurbineService.simulate(SteamTurbineRequest())
    assert res.shaft_power_mw > 0
    assert 0.1 < res.rankine_thermal_efficiency < 0.6
