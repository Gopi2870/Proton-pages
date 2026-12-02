"""
Unit Tests for Adsorption Isotherms (Langmuir, Freundlich & BET).
"""
from services.chemistry.app.models.adsorption_isotherm import AdsorptionRequest
from services.chemistry.app.services.adsorption_isotherm_service import AdsorptionIsothermService


def test_adsorption_models_and_bet_area():
    svc = AdsorptionIsothermService()
    lang = svc.simulate(AdsorptionRequest(model="langmuir", q_max_mg_g=100.0, k_l_bar_inv=2.0))
    assert len(lang.points) == 15
    assert lang.half_saturation_pressure_bar == 0.5
    assert lang.points[-1].uptake < 100.0

    bet = svc.simulate(AdsorptionRequest(model="bet", v_mono_cm3_g=50.0, c_bet=100.0))
    assert bet.bet_surface_area_m2_g == 217.8
    assert bet.points[-1].uptake > bet.points[0].uptake

    fr = svc.simulate(AdsorptionRequest(model="freundlich", k_f=30.0, n_freundlich=2.0))
    assert fr.points[-1].uptake == 30.0
