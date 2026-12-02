from services.chemistry.app.models.ultrafiltration import UltrafiltrationRequest
from services.chemistry.app.services.ultrafiltration_service import UltrafiltrationService


def test_ultrafiltration_gel_polarization():
    res = UltrafiltrationService.simulate(UltrafiltrationRequest())
    assert res.operating_flux_lmh > 0
    assert res.gel_limited_flux_lmh > 0
    assert res.polarization_modulus >= 1.0
    assert res.wall_concentration_g_l <= 220.0
