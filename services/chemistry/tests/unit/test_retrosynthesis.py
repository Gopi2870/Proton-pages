"""
Unit Tests for Organic Retrosynthesis & Protecting Group Orthogonality Service.
"""
import pytest

from services.chemistry.app.models.retrosynthesis import ProtectingGroupCheckRequest
from services.chemistry.app.services.retrosynthesis_service import RetrosynthesisService


def test_list_transforms_and_targets_metrics():
    svc = RetrosynthesisService()
    transforms = svc.list_transforms()
    assert len(transforms) >= 12
    assert len(svc.list_transforms("Suzuki")) == 1

    targets = svc.list_targets()
    assert len(targets) >= 5
    ibu = svc.get_target_detail("target-ibuprofen-bhc")
    assert ibu.step_count == 3
    # 0.95 * 0.99 * 0.96 = 0.90288 -> 90.29%
    assert ibu.overall_yield_pct == pytest.approx(90.29, abs=0.05)
    assert ibu.atom_economy_pct > 80.0


def test_protecting_group_compatibility_and_orthogonal_recommendations():
    svc = RetrosynthesisService()
    # TBS is stable to Grignard & Pd/H2
    ok = svc.check_protecting_group(
        ProtectingGroupCheckRequest(
            protecting_group_id="pg-tbs", planned_conditions=["grignard", "pd_h2"]
        )
    )
    assert ok.compatible is True
    assert ok.failed_conditions == []

    # TBS fails strong_acid, and Bn is recommended as an orthogonal alcohol alternative
    fail = svc.check_protecting_group(
        ProtectingGroupCheckRequest(
            protecting_group_id="pg-tbs", planned_conditions=["strong_acid", "grignard"]
        )
    )
    assert fail.compatible is False
    assert fail.failed_conditions == ["strong_acid"]
    assert "pg-bn" in fail.recommended_orthogonal_ids


def test_unknown_ids_and_invalid_conditions_raise():
    svc = RetrosynthesisService()
    with pytest.raises(KeyError):
        svc.get_target_detail("nonexistent-target")
    with pytest.raises(KeyError):
        svc.check_protecting_group(
            ProtectingGroupCheckRequest(
                protecting_group_id="missing-pg", planned_conditions=["strong_base"]
            )
        )
    with pytest.raises(ValueError):
        svc.check_protecting_group(
            ProtectingGroupCheckRequest(
                protecting_group_id="pg-tbs", planned_conditions=["magic_reagent"]
            )
        )
