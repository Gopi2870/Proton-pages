from app.models.centrifuge_separation import CentrifugeRequest
from app.services.centrifuge_separation_service import CentrifugeSeparationService


def test_centrifuge_sigma_factor_and_cut_size():
    req = CentrifugeRequest(speed_rpm=12000.0, feed_flow_l_min=15.0)
    res = CentrifugeSeparationService.simulate(req)
    assert res.relative_centrifugal_force_g > 10000.0
    assert res.sigma_factor_m2 > 100.0
    assert 0.1 < res.cut_diameter_um < 5.0
    assert len(res.curve) == 10
