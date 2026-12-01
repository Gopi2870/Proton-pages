"""
Unit Tests for Antoine Binary VLE & McCabe-Thiele Stage Stepping Solver.
"""
import pytest

from services.chemistry.app.models.distillation import DistillationDesignRequest
from services.chemistry.app.services.distillation_service import DistillationService


def test_benzene_toluene_bubble_point_and_stages():
    svc = DistillationService()
    comps = {c.id: c for c in svc.list_components()}
    assert len(comps) >= 12
    # Pure water vapor pressure at 100 C should be ~760 mmHg
    p_water_100 = svc.psat_mmhg(comps["comp-water"], 100.0)
    assert p_water_100 == pytest.approx(760.0, rel=0.01)

    res = svc.design_column(
        DistillationDesignRequest(
            preset_id="mix-benzene-toluene",
            pressure_mmhg=760.0,
            z_feed=0.45,
            x_distillate=0.94,
            x_bottoms=0.05,
            q_feed=1.0,
            reflux_ratio=2.4,
            murphree_efficiency=0.80,
        )
    )
    assert res.avg_relative_volatility == pytest.approx(2.45, abs=0.25)
    assert res.r_min_pinch < res.actual_reflux_ratio
    assert 8 <= res.theoretical_stages <= 18
    assert 1 <= res.optimal_feed_stage <= res.theoretical_stages
    assert res.actual_stages_murphree >= res.theoretical_stages


def test_reflux_increase_reduces_stages_and_invalid_balance_raises():
    svc = DistillationService()
    low_r = svc.design_column(DistillationDesignRequest(reflux_ratio=2.0))
    high_r = svc.design_column(DistillationDesignRequest(reflux_ratio=8.0))
    assert high_r.theoretical_stages <= low_r.theoretical_stages

    with pytest.raises(ValueError):
        svc.design_column(DistillationDesignRequest(z_feed=0.95, x_distillate=0.90))
    with pytest.raises(KeyError):
        svc.design_column(DistillationDesignRequest(preset_id="missing-mix"))
