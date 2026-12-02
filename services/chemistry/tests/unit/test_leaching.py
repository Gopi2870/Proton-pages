from services.chemistry.app.models.leaching import LeachingRequest
from services.chemistry.app.services.leaching_service import LeachingService


def test_leaching_shrinking_core():
    res = LeachingService.simulate(LeachingRequest())
    assert res.tau_complete_min > 0
    assert 0 < res.conversion_fraction <= 1.0
    assert abs((res.unreacted_core_radius_mm + res.ash_layer_thickness_mm) - 2.0) < 0.01
