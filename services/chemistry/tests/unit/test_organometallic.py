"""
Unit tests for Organometallic Electron Counting (Neutral vs Ionic Equivalence) and Catalytic Cycles.
"""
import pytest
from services.chemistry.app.models.organometallic import (
    ArylSubstrateClass,
    CatalyticCycleRequest,
    CatalyticReactionType,
    ElectronCountRequest,
)
from services.chemistry.app.services.organometallic_service import OrganometallicService


def test_canonical_18e_and_16e_complexes():
    service = OrganometallicService()

    # Ferrocene: [Fe(Cp)2] -> Fe(II) d6 + 2 * 6e = 18e
    ferrocene = service.evaluate_complex(ElectronCountRequest(metal_symbol="Fe", net_complex_charge=0, ligand_ids=["cp", "cp"]))
    assert ferrocene.formal_oxidation_state == 2
    assert ferrocene.d_electron_count == 6
    assert ferrocene.ionic_method_total == 18
    assert ferrocene.neutral_method_total == 18
    assert ferrocene.follows_18_electron_rule is True

    # Vaska's complex: [IrCl(CO)(PPh3)2] -> Ir(I) d8 + 8e = 16e Square Planar
    vaska = service.evaluate_complex(
        ElectronCountRequest(metal_symbol="Ir", net_complex_charge=0, ligand_ids=["cl", "co", "pph3", "pph3"])
    )
    assert vaska.formal_oxidation_state == 1
    assert vaska.d_electron_count == 8
    assert vaska.ionic_method_total == 16
    assert vaska.neutral_method_total == 16
    assert "Square Planar" in vaska.predicted_geometry

    # Pd(PPh3)4 -> Pd(0) d10 + 8e = 18e Tetrahedral
    pd_tet = service.evaluate_complex(
        ElectronCountRequest(metal_symbol="Pd", net_complex_charge=0, ligand_ids=["pph3", "pph3", "pph3", "pph3"])
    )
    assert pd_tet.formal_oxidation_state == 0
    assert pd_tet.ionic_method_total == 18
    assert "Tetrahedral" in pd_tet.predicted_geometry

    # [Co(CO)4]- -> Co(-1) d10 + 8e = 18e
    cobalt_anion = service.evaluate_complex(
        ElectronCountRequest(metal_symbol="Co", net_complex_charge=-1, ligand_ids=["co", "co", "co", "co"])
    )
    assert cobalt_anion.formal_oxidation_state == -1
    assert cobalt_anion.ionic_method_total == 18
    assert cobalt_anion.neutral_method_total == 18


def test_suzuki_reactivity_order_and_ligand_effect():
    service = OrganometallicService()

    ar_i = service.simulate_catalytic_cycle(
        CatalyticCycleRequest(
            reaction_type=CatalyticReactionType.SUZUKI_MIYAURA,
            ligand_id="pph3",
            substrate_class=ArylSubstrateClass.ARYL_IODIDE,
            temperature_c=60.0,
        )
    )
    ar_cl_pph3 = service.simulate_catalytic_cycle(
        CatalyticCycleRequest(
            reaction_type=CatalyticReactionType.SUZUKI_MIYAURA,
            ligand_id="pph3",
            substrate_class=ArylSubstrateClass.ARYL_CHLORIDE,
            temperature_c=60.0,
        )
    )
    ar_cl_bulky = service.simulate_catalytic_cycle(
        CatalyticCycleRequest(
            reaction_type=CatalyticReactionType.SUZUKI_MIYAURA,
            ligand_id="ptbu3",
            substrate_class=ArylSubstrateClass.ARYL_CHLORIDE,
            temperature_c=60.0,
        )
    )
    assert ar_i.turnover_frequency_per_hour > ar_cl_pph3.turnover_frequency_per_hour
    assert ar_cl_bulky.turnover_frequency_per_hour > ar_cl_pph3.turnover_frequency_per_hour
    assert len(ar_i.kinetic_time_profile) == 13


def test_unknown_metal_and_ligand_raise():
    service = OrganometallicService()
    with pytest.raises(KeyError):
        service.evaluate_complex(ElectronCountRequest(metal_symbol="Zz", ligand_ids=["co"]))
    with pytest.raises(KeyError):
        service.evaluate_complex(ElectronCountRequest(metal_symbol="Fe", ligand_ids=["unknown-lig"]))
