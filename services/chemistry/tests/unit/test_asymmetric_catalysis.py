"""
Unit Tests for Asymmetric Catalysis Eyring Enantioselectivity & Kagan NLE Service.
"""
import pytest

from services.chemistry.app.models.asymmetric_catalysis import AsymmetricAnalysisRequest
from services.chemistry.app.services.asymmetric_catalysis_service import (
    AsymmetricCatalysisService,
)


def test_noyori_high_ee_and_temperature_sensitivity():
    svc = AsymmetricCatalysisService()
    cold = svc.analyze(
        AsymmetricAnalysisRequest(
            catalyst_id="cat-noyori-binap", temperature_k=273.15, catalyst_ee_pct=100.0
        )
    )
    hot = svc.analyze(
        AsymmetricAnalysisRequest(
            catalyst_id="cat-noyori-binap", temperature_k=363.15, catalyst_ee_pct=100.0
        )
    )
    assert cold.enantiomeric_excess_pct > 99.0
    assert cold.enantiomeric_excess_pct > hot.enantiomeric_excess_pct
    assert pytest.approx(100.0, abs=0.05) == cold.major_enantiomer_pct + cold.minor_enantiomer_pct
    assert cold.hplc_resolution_rs >= 1.5


def test_sharpless_positive_nle_and_unknown_catalyst():
    svc = AsymmetricCatalysisService()
    # Sharpless (+)-DET has kagan_g_factor > 0 -> at 40% catalyst ee, product ee > 0.4 * max_ee
    res = svc.analyze(
        AsymmetricAnalysisRequest(
            catalyst_id="cat-sharpless-det", temperature_k=253.15, catalyst_ee_pct=40.0
        )
    )
    point_40 = next(pt for pt in res.nle_curve if pt.catalyst_ee_pct == 40.0)
    assert point_40.product_ee_pct > point_40.linear_reference_pct

    with pytest.raises(KeyError):
        svc.analyze(AsymmetricAnalysisRequest(catalyst_id="unknown-cat"))
