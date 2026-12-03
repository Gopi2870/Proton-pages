from services.chemistry.app.models.ergun import ErgunRequest
from services.chemistry.app.services.ergun_service import ErgunService


def test_ergun_packed_bed():
    res = ErgunService.simulate(ErgunRequest())
    assert res.pressure_drop_pa > 0
    assert res.particle_reynolds > 0
    assert res.viscous_term_pa_m > 0
    assert res.inertial_term_pa_m > 0
