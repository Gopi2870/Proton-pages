from app.models.sedimentation import SedimentationRequest
from app.services.sedimentation_service import SedimentationService


def test_sedimentation_thickener_area_and_flux():
    req = SedimentationRequest(
        feed_flow_m3_h=120.0,
        feed_conc_kg_m3=40.0,
        underflow_conc_kg_m3=280.0,
    )
    res = SedimentationService.simulate(req)
    assert res.required_thickener_area_m2 > 0
    assert res.thickener_diameter_m > 0
    assert abs((res.overflow_rate_m3_h + res.underflow_rate_m3_h) - 120.0) < 0.1
    assert len(res.curve) == 12
