from app.models.ion_exchange import IonExchangeRequest
from app.services.ion_exchange_service import IonExchangeService


def test_ion_exchange_thomas_breakthrough():
    res = IonExchangeService.simulate(IonExchangeRequest())
    assert res.stoichiometric_time_min > res.breakthrough_time_5pct_min
    assert res.bed_volumes_treated > 50
    assert len(res.curve) == 13
