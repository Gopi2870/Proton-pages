"""
Unit Tests for Electrochemical Impedance Spectroscopy (EIS).
"""
from services.chemistry.app.models.eis_impedance import EisSimulationRequest
from services.chemistry.app.services.eis_impedance_service import EisImpedanceService


def test_eis_randles_circuit_nyquist():
    svc = EisImpedanceService()
    res = svc.simulate(
        EisSimulationRequest(
            rs_ohm=10.0,
            rct_ohm=100.0,
            cdl_uf=20.0,
            warburg_sigma=0.0,
            freq_min_hz=0.1,
            freq_max_hz=100000.0,
        )
    )
    assert len(res.points) == 25
    assert res.semicircle_peak_neg_z_imag_ohm == 50.0
    # High-frequency limit approaches Rs = 10 Ohm
    assert res.points[-1].z_real_ohm < 15.0
    # Low-frequency limit approaches Rs + Rct = 110 Ohm
    assert res.low_freq_z_real_ohm > 105.0
