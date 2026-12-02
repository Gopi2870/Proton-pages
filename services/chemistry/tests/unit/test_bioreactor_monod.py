from app.models.bioreactor_monod import BioreactorMonodRequest
from app.services.bioreactor_monod_service import BioreactorMonodService


def test_chemostat_monod_steady_state_and_washout():
    req = BioreactorMonodRequest(
        mu_max_h_inv=0.45,
        ks_g_l=0.15,
        yield_yxs=0.48,
        feed_substrate_s0_g_l=20.0,
        dilution_rate_h_inv=0.25,
    )
    res = BioreactorMonodService.simulate(req)
    assert not res.washout
    assert res.steady_biomass_g_l > 5.0
    assert res.biomass_productivity_g_l_h > 0
    assert len(res.curve) == 14

    washout_res = BioreactorMonodService.simulate(BioreactorMonodRequest(dilution_rate_h_inv=0.5))
    assert washout_res.washout
    assert washout_res.steady_biomass_g_l == 0.0
