from services.chemistry.app.models.scrubber import ScrubberRequest
from services.chemistry.app.services.scrubber_service import ScrubberService


def test_scrubber_efficiency():
    res = ScrubberService.simulate(ScrubberRequest())
    assert res.pressure_drop_kpa > 0
    assert 0.5 < res.collection_efficiency <= 1.0
    assert res.sauter_droplet_um > 20.0
