from services.chemistry.app.models.cooling_tower import CoolingTowerRequest
from services.chemistry.app.services.cooling_tower_service import CoolingTowerService


def test_cooling_tower_merkel():
    res = CoolingTowerService.simulate(CoolingTowerRequest())
    assert res.cooling_range_c == 12.0
    assert res.approach_c == 6.0
    assert res.merkel_ntu > 0
    assert 0 < res.effectiveness < 1.0
