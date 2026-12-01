"""
Unit Tests for Complexometric EDTA Chelometry & Conditional Stability Solver.
"""
import pytest

from services.chemistry.app.models.edta_chelometry import EdtaTitrationRequest
from services.chemistry.app.services.edta_chelometry_service import EdtaChelometryService


def test_alpha_y4_harris_benchmark_and_mg_ca_feasibility():
    svc = EdtaChelometryService()
    # Harris Table 12-1 benchmark: alpha_Y4- at pH 10.0 ~ 0.30, pH 4.0 ~ 3.0e-9
    a10 = svc.alpha_y4(10.0)
    assert 0.25 <= a10 <= 0.36
    assert svc.alpha_y4(4.0) < 1e-8

    # Mg2+ (log Kf 8.79) is quantitative at pH 10 (log Kf' ~ 8.27 >= 6.0) but NOT at pH 5
    mg_ph10 = svc.simulate_titration(EdtaTitrationRequest(metal_id="edta-mg2", ph=10.0))
    mg_ph5 = svc.simulate_titration(EdtaTitrationRequest(metal_id="edta-mg2", ph=5.0))
    assert mg_ph10.quantitative_endpoint_feasible is True
    assert mg_ph5.quantitative_endpoint_feasible is False

    # Fe3+ (log Kf 25.10) remains quantitative even at pH 2.5
    fe_ph25 = svc.simulate_titration(EdtaTitrationRequest(metal_id="edta-fe3", ph=2.5))
    assert fe_ph25.quantitative_endpoint_feasible is True
    assert fe_ph25.equivalence_volume_ml == pytest.approx(50.0, abs=0.01)


def test_pm_monotonic_sigmoidal_rise_and_unknown_metal():
    svc = EdtaChelometryService()
    ca = svc.simulate_titration(EdtaTitrationRequest(metal_id="edta-ca2", ph=11.0))
    pms = [pt.pm_value for pt in ca.titration_curve]
    assert pms == sorted(pms)
    assert ca.pm_at_equivalence > 5.5

    with pytest.raises(KeyError):
        svc.simulate_titration(EdtaTitrationRequest(metal_id="unknown-metal"))
