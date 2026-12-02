from services.chemistry.app.models.cyclone import CycloneRequest
from services.chemistry.app.services.cyclone_service import CycloneService


def test_cyclone_lapple_cut_size():
    res = CycloneService.simulate(CycloneRequest())
    assert res.cut_size_d50_um > 0
    assert 0 < res.collection_efficiency <= 1.0
    assert res.pressure_drop_pa > 0
