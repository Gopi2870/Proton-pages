from services.chemistry.app.models.hydrocyclone import HydrocycloneRequest
from services.chemistry.app.services.hydrocyclone_service import HydrocycloneService


def test_hydrocyclone_plitt():
    res = HydrocycloneService.simulate(HydrocycloneRequest())
    assert res.cut_size_d50c_um > 0
    assert 0 < res.underflow_partition_efficiency < 1.0
    assert res.volumetric_throughput_m3_h > 0
