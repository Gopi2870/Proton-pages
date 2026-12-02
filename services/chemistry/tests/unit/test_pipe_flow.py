from app.models.pipe_flow import PipeFlowRequest
from app.services.pipe_flow_service import PipeFlowService


def test_turbulent_pipe_flow_darcy_weisbach():
    req = PipeFlowRequest(
        pipe_diameter_m=0.1,
        pipe_length_m=150.0,
        volumetric_flow_m3_s=0.02,
    )
    res = PipeFlowService.simulate(req)
    assert "Turbulent" in res.flow_regime
    assert res.reynolds_number > 100000
    assert 0.01 < res.friction_factor_f < 0.05
    assert res.head_loss_m > 0
    assert res.pump_power_kw > 0
    assert len(res.curve) == 10


def test_laminar_pipe_flow():
    req = PipeFlowRequest(
        pipe_diameter_m=0.02,
        volumetric_flow_m3_s=0.00005,
        fluid_viscosity_pas=0.01,
    )
    res = PipeFlowService.simulate(req)
    assert "Laminar" in res.flow_regime
    assert abs(res.friction_factor_f - (64.0 / res.reynolds_number)) < 1e-3
