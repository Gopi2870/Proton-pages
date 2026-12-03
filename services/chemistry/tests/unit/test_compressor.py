from services.chemistry.app.models.compressor import CompressorRequest
from services.chemistry.app.services.compressor_service import CompressorService


def test_compressor_isentropic():
    res = CompressorService.simulate(CompressorRequest())
    assert res.compression_ratio > 5.0
    assert res.actual_outlet_temp_c > res.isentropic_outlet_temp_c > 25.0
    assert res.shaft_power_kw > 0
