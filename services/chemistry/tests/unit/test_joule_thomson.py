from app.models.joule_thomson import JouleThomsonRequest
from app.services.joule_thomson_service import JouleThomsonService


def test_joule_thomson_nitrogen_cooling_and_helium_heating():
    n2 = JouleThomsonService.simulate(JouleThomsonRequest(gas="nitrogen"))
    he = JouleThomsonService.simulate(JouleThomsonRequest(gas="helium"))
    assert n2.temp_change_c < 0
    assert "Cooling" in n2.effect
    assert he.temp_change_c > 0
    assert "Heating" in he.effect
