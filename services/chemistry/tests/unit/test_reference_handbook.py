"""
Unit Tests for Quantitative Physical Chemistry Reference Handbook & Redox Cell Pairing.
"""
import pytest

from services.chemistry.app.models.reference_handbook import RedoxCellPairRequest
from services.chemistry.app.services.reference_handbook_service import ReferenceHandbookService


def test_pka_table_search_and_ordering():
    svc = ReferenceHandbookService()
    all_entries = svc.list_pka()
    assert len(all_entries) >= 30
    # Verify pKa monotonically non-decreasing in the curated table
    pkas = [e.pka for e in all_entries]
    assert pkas == sorted(pkas)

    acetic = svc.list_pka("CH3COOH")
    assert len(acetic) == 1
    assert acetic[0].acid_formula == "CH3COOH"
    assert acetic[0].pka == pytest.approx(4.76)

    acetic_group = svc.list_pka("acetic")
    assert len(acetic_group) == 3


def test_redox_thermochem_and_solvent_queries():
    svc = ReferenceHandbookService()
    assert len(svc.list_redox()) >= 20
    assert len(svc.list_redox("MnO4")) == 1

    thermo = svc.list_thermochem("Glucose")
    assert len(thermo) == 1
    assert thermo[0].delta_hf_kj == pytest.approx(-1273.3)

    solvents = svc.list_solvents("DMSO")
    assert len(solvents) == 1
    assert solvents[0].uv_cutoff_nm > 200


def test_daniell_cell_and_nonspontaneous_cell_pairing():
    svc = ReferenceHandbookService()
    daniell = svc.compute_redox_cell(
        RedoxCellPairRequest(cathode_id="redox-cu2-cu", anode_id="redox-zn2")
    )
    assert daniell.balanced_electrons_n == 2
    assert daniell.e0_cell_volts == pytest.approx(1.10)
    assert daniell.delta_g0_kj_mol < -200.0
    assert daniell.spontaneous is True
    assert "Zn(s) | Zn2+ || Cu2+ | Cu(s)" == daniell.cell_notation

    # Unequal electrons (MnO4- n=5 vs Fe2+ or Al3+ n=3 -> LCM = 15)
    permanganate_al = svc.compute_redox_cell(
        RedoxCellPairRequest(cathode_id="redox-mno4", anode_id="redox-al3")
    )
    assert permanganate_al.balanced_electrons_n == 15
    assert permanganate_al.e0_cell_volts == pytest.approx(3.17)
    assert permanganate_al.spontaneous is True

    # Reverse Daniell should be non-spontaneous with positive delta_G0
    reversed_cell = svc.compute_redox_cell(
        RedoxCellPairRequest(cathode_id="redox-zn2", anode_id="redox-cu2-cu")
    )
    assert reversed_cell.e0_cell_volts == pytest.approx(-1.10)
    assert reversed_cell.delta_g0_kj_mol > 200.0
    assert reversed_cell.spontaneous is False


def test_unknown_redox_half_cell_raises_key_error():
    svc = ReferenceHandbookService()
    with pytest.raises(KeyError):
        svc.compute_redox_cell(
            RedoxCellPairRequest(cathode_id="missing-id", anode_id="redox-zn2")
        )
