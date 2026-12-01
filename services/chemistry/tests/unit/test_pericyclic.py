"""
Unit tests for Woodward-Hoffmann Orbital Symmetry Selection Rules and Hückel FMO Phases.
"""
import pytest
from services.chemistry.app.models.pericyclic import (
    ActivationMode,
    CycloadditionRequest,
    ElectrocyclizationRequest,
    SigmatropicRequest,
)
from services.chemistry.app.services.pericyclic_service import PericyclicService


def test_electrocyclization_4n_vs_4n_plus_2_selection_rules():
    service = PericyclicService()

    # 4pi thermal -> Conrotatory
    e4_th = service.analyze_electrocyclization(
        ElectrocyclizationRequest(pi_electrons=4, activation_mode=ActivationMode.THERMAL, substituent_config="E,E")
    )
    assert "Conrotatory" in e4_th.allowed_rotation_mode
    assert e4_th.orbital_lobes[0].homo_phase != e4_th.orbital_lobes[-1].homo_phase

    # 4pi photochemical -> Disrotatory
    e4_hv = service.analyze_electrocyclization(
        ElectrocyclizationRequest(pi_electrons=4, activation_mode=ActivationMode.PHOTOCHEMICAL, substituent_config="E,E")
    )
    assert "Disrotatory" in e4_hv.allowed_rotation_mode
    assert e4_hv.orbital_lobes[0].homo_phase == e4_hv.orbital_lobes[-1].homo_phase

    # 6pi thermal -> Disrotatory; 6pi photo -> Conrotatory
    e6_th = service.analyze_electrocyclization(
        ElectrocyclizationRequest(pi_electrons=6, activation_mode=ActivationMode.THERMAL)
    )
    e6_hv = service.analyze_electrocyclization(
        ElectrocyclizationRequest(pi_electrons=6, activation_mode=ActivationMode.PHOTOCHEMICAL)
    )
    assert "Disrotatory" in e6_th.allowed_rotation_mode
    assert "Conrotatory" in e6_hv.allowed_rotation_mode

    with pytest.raises(ValueError):
        service.analyze_electrocyclization(ElectrocyclizationRequest(pi_electrons=5))


def test_cycloaddition_and_sigmatropic_selection_rules():
    service = PericyclicService()

    # Diels-Alder [4s + 2s] thermally allowed
    da = service.analyze_cycloaddition(
        CycloadditionRequest(component_a_electrons=4, component_b_electrons=2, activation_mode=ActivationMode.THERMAL)
    )
    assert da.is_symmetry_allowed is True

    # [2s + 2s] thermally forbidden, photochemically allowed
    c22_th = service.analyze_cycloaddition(
        CycloadditionRequest(component_a_electrons=2, component_b_electrons=2, activation_mode=ActivationMode.THERMAL)
    )
    c22_hv = service.analyze_cycloaddition(
        CycloadditionRequest(component_a_electrons=2, component_b_electrons=2, activation_mode=ActivationMode.PHOTOCHEMICAL)
    )
    assert c22_th.is_symmetry_allowed is False
    assert c22_hv.is_symmetry_allowed is True

    # [3,3] Cope thermally allowed suprafacial; [1,3] C-shift requires inversion suprafacially
    cope = service.analyze_sigmatropic(SigmatropicRequest(order_i=3, order_j=3, activation_mode=ActivationMode.THERMAL))
    assert cope.is_thermally_allowed_suprafacial is True

    s13_c = service.analyze_sigmatropic(
        SigmatropicRequest(order_i=1, order_j=3, activation_mode=ActivationMode.THERMAL, is_hydrogen_shift=False)
    )
    assert s13_c.is_thermally_allowed_suprafacial is False
    assert "Inversion" in s13_c.migrating_group_stereochemistry
