from services.chemistry.app.models.npsh import NpshRequest
from services.chemistry.app.services.npsh_service import NpshService


def test_npsh_cavitation():
    res = NpshService.simulate(NpshRequest())
    assert res.npsh_available_m > 3.5
    assert res.is_cavitating is False
    assert res.cavitation_margin_m > 0
