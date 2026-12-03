from services.chemistry.app.models.baghouse import BaghouseRequest
from services.chemistry.app.services.baghouse_service import BaghouseService


def test_baghouse_filtration():
    res = BaghouseService.simulate(BaghouseRequest())
    assert res.air_to_cloth_ratio_m_min == 1.5
    assert res.total_pressure_drop_pa > 250.0
