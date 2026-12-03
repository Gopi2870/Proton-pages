from services.chemistry.app.models.msmpr import MsmprRequest
from services.chemistry.app.services.msmpr_service import MsmprService


def test_msmpr_population_balance():
    res = MsmprService.simulate(MsmprRequest())
    assert res.dominant_crystal_size_um == 337.5
    assert res.mean_crystal_size_um == 450.0
    assert res.magma_density_kg_m3 > 0
