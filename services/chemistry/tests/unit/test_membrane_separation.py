from app.models.membrane_separation import MembraneSeparationRequest
from app.services.membrane_separation_service import MembraneSeparationService


def test_gas_permeation_enriches_faster_permeating_component():
    req = MembraneSeparationRequest(
        mode="gas_permeation",
        feed_mole_fraction_a=0.21,
        permeance_a_gpu=120.0,
        permeance_b_gpu=20.0,
        stage_cut_theta=0.35,
    )
    res = MembraneSeparationService.simulate(req)
    assert res.selectivity_alpha == 6.0
    assert res.permeate_purity_a > req.feed_mole_fraction_a
    assert res.retentate_purity_a < req.feed_mole_fraction_a
    assert res.required_area_m2 > 0
    assert len(res.curve) == 9


def test_reverse_osmosis_osmotic_pressure_and_rejection():
    req = MembraneSeparationRequest(
        mode="reverse_osmosis",
        ro_feed_conc_kg_m3=35.0,
        ro_temp_c=25.0,
        ro_applied_pressure_bar=55.0,
    )
    res = MembraneSeparationService.simulate(req)
    assert 25.0 < res.osmotic_pressure_bar < 35.0
    assert res.water_flux_lmh > 0
    assert 95.0 < res.salt_rejection_pct <= 100.0
