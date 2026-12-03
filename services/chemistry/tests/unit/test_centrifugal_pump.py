from services.chemistry.app.models.centrifugal_pump import CentrifugalPumpRequest
from services.chemistry.app.services.centrifugal_pump_service import CentrifugalPumpService


def test_centrifugal_pump_affinity():
    res = CentrifugalPumpService.simulate(CentrifugalPumpRequest())
    assert res.scaled_flow_m3_h > 120.0
    assert res.scaled_head_m > 45.0
    assert res.brake_power_kw > res.hydraulic_power_kw
