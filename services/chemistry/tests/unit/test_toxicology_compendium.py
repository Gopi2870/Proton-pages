"""
Unit Tests for Chemical Process Safety & Toxicology Compendium.
"""
import pytest

from services.chemistry.app.models.toxicology_compendium import ExposureAssessmentRequest
from services.chemistry.app.services.toxicology_compendium_service import ToxicologyCompendiumService


def test_toxicology_exposure_assessment():
    svc = ToxicologyCompendiumService()
    assert len(svc.list_substances()) >= 8

    high_exp = svc.assess_exposure(
        ExposureAssessmentRequest(
            substance_id="benzene",
            measured_concentration_ppm=2.0,
            exposure_hours=8.0,
        )
    )
    assert high_exp.tlv_ratio == 4.0
    assert "HIGH" in high_exp.risk_classification
    assert high_exp.saturated_vapor_ppm > 100000

    with pytest.raises(KeyError):
        svc.assess_exposure(ExposureAssessmentRequest(substance_id="unknown-chem"))
