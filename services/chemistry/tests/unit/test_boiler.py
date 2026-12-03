from services.chemistry.app.models.boiler import BoilerRequest
from services.chemistry.app.services.boiler_service import BoilerService


def test_boiler_efficiency():
    res = BoilerService.simulate(BoilerRequest())
    assert 50.0 < res.thermal_efficiency_pct < 99.0
    assert res.heat_output_mw > 0
    assert res.evaporation_ratio > 5.0
