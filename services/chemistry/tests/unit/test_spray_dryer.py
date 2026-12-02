from app.models.spray_dryer import SprayDryerRequest
from app.services.spray_dryer_service import SprayDryerService


def test_spray_dryer_evaporation_and_thermal_efficiency():
    res = SprayDryerService.simulate(SprayDryerRequest())
    assert res.evaporation_rate_kg_h == 150.0
    assert res.powder_rate_kg_h == 50.0
    assert 40.0 < res.thermal_efficiency_pct < 80.0
    assert res.droplet_evap_time_s > 0
