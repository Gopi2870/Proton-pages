from app.models.gas_absorption import GasAbsorptionRequest
from app.services.gas_absorption_service import GasAbsorptionService


def test_gas_absorption_colburn_ntu_and_height():
    req = GasAbsorptionRequest(
        gas_flow_mol_s=25.0,
        liquid_flow_mol_s=40.0,
        henry_slope_m=1.1,
        inlet_gas_mole_frac=0.05,
        target_removal_pct=95.0,
        htu_og_m=0.65,
    )
    res = GasAbsorptionService.simulate(req)
    assert res.absorption_factor_a > 1.0
    assert res.ntu_og > 2.0
    assert res.packing_height_m > 1.0
    assert len(res.profile) == 11


def test_higher_removal_requires_taller_column():
    r90 = GasAbsorptionService.simulate(GasAbsorptionRequest(target_removal_pct=90.0))
    r99 = GasAbsorptionService.simulate(GasAbsorptionRequest(target_removal_pct=99.0))
    assert r99.packing_height_m > r90.packing_height_m
