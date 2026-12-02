from app.models.flow_meter import FlowMeterRequest
from app.services.flow_meter_service import FlowMeterService


def test_orifice_vs_venturi_discharge_and_loss():
    orifice = FlowMeterService.simulate(FlowMeterRequest(meter_type="orifice"))
    venturi = FlowMeterService.simulate(FlowMeterRequest(meter_type="venturi"))
    assert venturi.volumetric_flow_l_s > orifice.volumetric_flow_l_s
    assert orifice.permanent_loss_pct > venturi.permanent_loss_pct
    assert len(orifice.curve) == 10
