"""
Unit tests for Chemical Hazard Classification, NFPA-704 Integrity, and Incompatibility Rules.
"""
import pytest
from services.chemistry.app.models.chemical_safety import (
    CompatibilityGroup,
    HazardSeverity,
    SafetyCompatibilityRequest,
)
from services.chemistry.app.services.chemical_safety_service import (
    SAFETY_REAGENT_DB,
    ChemicalSafetyService,
)


def test_reagent_database_integrity():
    assert len(SAFETY_REAGENT_DB) >= 24
    ids = [r.id for r in SAFETY_REAGENT_DB]
    assert len(ids) == len(set(ids))
    cas_numbers = [r.cas_number for r in SAFETY_REAGENT_DB]
    assert len(cas_numbers) == len(set(cas_numbers))


def test_incompatibility_rules_critical_pairs():
    service = ChemicalSafetyService()

    # Strong Acid + Cyanide Salt -> CRITICAL HCN release
    cyanide_mix = service.audit_compatibility(
        SafetyCompatibilityRequest(reagent_ids=["hcl-conc", "nacn-solid"])
    )
    assert cyanide_mix.overall_risk_level == HazardSeverity.CRITICAL
    assert cyanide_mix.safe_to_mix_on_bench is False
    assert any("HCN" in " ".join(w.toxic_byproducts) for w in cyanide_mix.warnings)

    # Bleach + Ammonia -> CRITICAL Chloramines
    bleach_nh3 = service.audit_compatibility(
        SafetyCompatibilityRequest(reagent_ids=["naocl-bleach", "nh4oh-conc"])
    )
    assert bleach_nh3.overall_risk_level == HazardSeverity.CRITICAL
    assert any("Chloramine" in w.reaction_class for w in bleach_nh3.warnings)

    # Bleach + Strong Acid -> CRITICAL Cl2 gas
    bleach_acid = service.audit_compatibility(
        SafetyCompatibilityRequest(reagent_ids=["naocl-bleach", "h2so4-conc"])
    )
    assert bleach_acid.overall_risk_level == HazardSeverity.CRITICAL
    assert any("Cl2" in " ".join(w.toxic_byproducts) for w in bleach_acid.warnings)

    # Sodium metal + Water -> CRITICAL Glovebox + Class D
    na_water = service.audit_compatibility(
        SafetyCompatibilityRequest(reagent_ids=["na-metal", "water-di"])
    )
    assert na_water.overall_risk_level == HazardSeverity.CRITICAL
    assert "Glovebox" in na_water.ventilation_requirement

    # Chloroform + Acetone -> HIGH Haloform runaway
    chloretone = service.audit_compatibility(
        SafetyCompatibilityRequest(reagent_ids=["chcl3", "acetone"])
    )
    assert chloretone.overall_risk_level == HazardSeverity.HIGH
    assert any("Haloform" in w.reaction_class for w in chloretone.warnings)


def test_peroxide_thermal_check_and_unknown_id():
    service = ChemicalSafetyService()
    warm_ether = service.audit_compatibility(
        SafetyCompatibilityRequest(reagent_ids=["ether-diethyl"], ambient_temp_c=35.0)
    )
    assert warm_ether.overall_risk_level == HazardSeverity.HIGH
    assert any("Peroxide" in w.reaction_class for w in warm_ether.warnings)

    with pytest.raises(KeyError):
        service.audit_compatibility(SafetyCompatibilityRequest(reagent_ids=["nonexistent-reagent"]))
