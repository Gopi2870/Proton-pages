"""
Unit Tests for Morse Anharmonic Oscillator & Rovibrational P/R-Branch IR Simulator.
"""
import pytest

from services.chemistry.app.models.morse_rovibrational import MorseRovibrationalRequest
from services.chemistry.app.services.morse_rovibrational_service import (
    MorseRovibrationalService,
)


def test_hcl_anharmonic_levels_dissociation_and_pr_asymmetry():
    svc = MorseRovibrationalService()
    res = svc.simulate(
        MorseRovibrationalRequest(molecule_id="mol-hcl-35", temperature_k=298.15, v_upper=1, j_max=10)
    )
    # HCl fundamental nu0 = omega_e - 2*omega_e*xe = 2990.95 - 105.64 = 2885.31 cm^-1
    assert res.fundamental_nu0_cm1 == pytest.approx(2885.31, abs=0.2)
    # Dissociation D0 of HCl ~ 432 kJ/mol (Morse overestimates real D0 slightly because of cubic truncation)
    assert res.dissociation_d0_kj_mol > 400.0
    # Birge-Sponer DeltaG decreases monotonically with v due to anharmonicity
    deltas = [lvl.delta_g_next_cm1 for lvl in res.vibrational_levels]
    assert deltas == sorted(deltas, reverse=True)

    # Check P-branch below origin and R-branch above origin
    p_lines = [l for l in res.rovibrational_lines if l.branch == "P"]
    r_lines = [l for l in res.rovibrational_lines if l.branch == "R"]
    assert all(l.wavenumber_cm1 < res.overtone_transition_cm1 for l in p_lines)
    assert all(l.wavenumber_cm1 > res.overtone_transition_cm1 for l in r_lines)


def test_isotopologue_shift_and_unknown_molecule():
    svc = MorseRovibrationalService()
    hcl = svc.simulate(MorseRovibrationalRequest(molecule_id="mol-hcl-35"))
    dcl = svc.simulate(MorseRovibrationalRequest(molecule_id="mol-dcl-35"))
    assert dcl.fundamental_nu0_cm1 < hcl.fundamental_nu0_cm1 * 0.75

    with pytest.raises(KeyError):
        svc.simulate(MorseRovibrationalRequest(molecule_id="unknown-diatomic"))
