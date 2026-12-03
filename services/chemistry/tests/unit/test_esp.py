from services.chemistry.app.models.esp import EspRequest
from services.chemistry.app.services.esp_service import EspService


def test_esp_deutsch_anderson():
    res = EspService.simulate(EspRequest())
    assert res.specific_collection_area_s_m > 20.0
    assert 90.0 < res.collection_efficiency_pct < 100.0
