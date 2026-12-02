"""
Unit Tests for Heat Exchanger LMTD & epsilon-NTU Design.
"""
import pytest

from services.chemistry.app.models.heat_exchanger import HeatExchangerRequest
from services.chemistry.app.services.heat_exchanger_service import HeatExchangerService


def test_heat_exchanger_counterflow_vs_parallelflow():
    svc = HeatExchangerService()
    counter = svc.design(
        HeatExchangerRequest(
            flow_arrangement="counterflow",
            t_hot_in_k=420.0,
            t_cold_in_k=295.0,
            c_hot_w_k=2500.0,
            c_cold_w_k=3200.0,
            u_w_m2k=450.0,
            area_m2=8.5,
        )
    )
    parallel = svc.design(
        HeatExchangerRequest(
            flow_arrangement="parallelflow",
            t_hot_in_k=420.0,
            t_cold_in_k=295.0,
            c_hot_w_k=2500.0,
            c_cold_w_k=3200.0,
            u_w_m2k=450.0,
            area_m2=8.5,
        )
    )
    assert counter.effectiveness > parallel.effectiveness
    assert counter.q_duty_kw > parallel.q_duty_kw
    assert counter.t_hot_out_k < 420.0
    assert counter.t_cold_out_k > 295.0

    with pytest.raises(ValueError):
        svc.design(HeatExchangerRequest(t_hot_in_k=290.0, t_cold_in_k=300.0))
