from services.chemistry.app.models.orifice_meter import OrificeMeterRequest
from services.chemistry.app.services.orifice_meter_service import OrificeMeterService


def test_orifice_meter():
    res = OrificeMeterService.simulate(OrificeMeterRequest())
    assert res.beta_ratio == 0.5
    assert res.volumetric_flow_m3_h > 0
    assert res.permanent_head_loss_kpa > 0
