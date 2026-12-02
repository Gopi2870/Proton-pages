from app.models.gas_compressor import GasCompressorRequest
from app.services.gas_compressor_service import GasCompressorService


def test_multistage_compressor_saves_power_over_single_stage():
    req = GasCompressorRequest(
        suction_pressure_bar=1.0,
        discharge_pressure_bar=12.0,
        num_stages=2,
    )
    res = GasCompressorService.simulate(req)
    assert res.compression_ratio_total == 12.0
    assert res.multistage_power_kw < res.single_stage_power_kw
    assert res.power_savings_pct > 10.0
    assert len(res.stages) == 2
