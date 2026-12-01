"""
Unit Tests for CSTR vs. PFR Levenspiel Reactor Sizing & Tanks-in-Series Solver.
"""
import math
import pytest

from services.chemistry.app.models.reactor_design import ReactorDesignRequest
from services.chemistry.app.services.reactor_design_service import ReactorDesignService


def test_first_order_pfr_analytic_match_and_volume_ordering():
    svc = ReactorDesignService()
    # First-order EO hydrolysis: analytic V_PFR = (v0 / k) * (-ln(1 - X))
    x_target = 0.80
    res = svc.design_reactors(
        ReactorDesignRequest(
            preset_id="rx-eo-hydrolysis",
            temperature_k=343.15,
            ca0_mol_l=1.5,
            volumetric_flow_l_s=0.4,
            target_conversion=x_target,
            cstr_tanks_in_series=3,
        )
    )
    analytic_pfr = (0.4 / res.k_rate_constant) * (-math.log(1.0 - x_target))
    assert res.pfr_volume_l == pytest.approx(analytic_pfr, rel=0.01)
    # PFR <= N-CSTR cascade <= single CSTR for positive-order kinetics
    assert res.pfr_volume_l < res.cstr_series_total_volume_l < res.cstr_single_volume_l
    assert res.cstr_to_pfr_volume_ratio > 1.5
    # Damkohler for 1st-order PFR at X=0.80 equals -ln(0.2) = 1.609
    assert res.damkohler_pfr == pytest.approx(-math.log(1.0 - x_target), rel=0.01)


def test_exothermic_vs_endothermic_adiabatic_temp_and_unknown_preset():
    svc = ReactorDesignService()
    exo = svc.design_reactors(
        ReactorDesignRequest(preset_id="rx-ac2o-hydrolysis", temperature_k=313.15, target_conversion=0.75)
    )
    assert exo.adiabatic_outlet_temp_k > 313.15

    endo = svc.design_reactors(
        ReactorDesignRequest(preset_id="rx-cumene-cracking", temperature_k=673.15, target_conversion=0.60)
    )
    assert endo.adiabatic_outlet_temp_k < 673.15

    with pytest.raises(KeyError):
        svc.design_reactors(ReactorDesignRequest(preset_id="missing-rx"))
