"""
Unit Tests for Semiconductor Photovoltaics & Shockley-Queisser Detailed Balance.
"""
import pytest

from services.chemistry.app.models.photovoltaics import PvSimulationRequest
from services.chemistry.app.services.photovoltaics_service import PhotovoltaicsService


def test_gaas_and_si_solar_cell_efficiency_and_temperature():
    svc = PhotovoltaicsService()
    assert len(svc.list_materials()) >= 7

    gaas = svc.simulate(PvSimulationRequest(material_id="pv-gaas", temperature_k=298.15))
    assert 26.0 <= gaas.pce_pct <= 34.5
    assert gaas.sq_theoretical_limit_pct >= gaas.pce_pct

    hot_gaas = svc.simulate(PvSimulationRequest(material_id="pv-gaas", temperature_k=350.0))
    assert hot_gaas.voc_v < gaas.voc_v
    assert hot_gaas.pce_pct < gaas.pce_pct

    with pytest.raises(KeyError):
        svc.simulate(PvSimulationRequest(material_id="unknown-pv"))
