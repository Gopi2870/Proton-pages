from app.models.thermal_runaway import ThermalRunawayRequest
from app.services.thermal_runaway_service import ThermalRunawayService


def test_semenov_thermal_runaway_criterion():
    safe = ThermalRunawayService.simulate(ThermalRunawayRequest(coolant_temp_c=60.0))
    unsafe = ThermalRunawayService.simulate(ThermalRunawayRequest(coolant_temp_c=140.0))
    assert unsafe.semenov_number_psi > safe.semenov_number_psi
    assert unsafe.runaway_risk is True
    assert abs(safe.critical_semenov - 0.3679) < 1e-3
    assert len(safe.curve) == 11
