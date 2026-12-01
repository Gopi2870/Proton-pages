"""
Unit tests for Bioinorganic Oxygen Binding (Hill Cooperativity & Bohr Effect) and Enzyme Inhibition.
"""
import math
from services.chemistry.app.models.bioinorganic import (
    EnzymeKineticsRequest,
    InhibitionMode,
    OxygenBindingRequest,
    OxygenCarrierType,
)
from services.chemistry.app.services.bioinorganic_service import BioinorganicService


def test_bohr_effect_shifts_hemoglobin_p50_and_delivery():
    service = BioinorganicService()
    normal = service.simulate_oxygen_binding(
        OxygenBindingRequest(carrier=OxygenCarrierType.HEMOGLOBIN, blood_ph=7.4, temperature_c=37.0, bpg_mm=4.5)
    )
    acidic = service.simulate_oxygen_binding(
        OxygenBindingRequest(carrier=OxygenCarrierType.HEMOGLOBIN, blood_ph=7.1, temperature_c=39.0, bpg_mm=6.0)
    )
    myoglobin = service.simulate_oxygen_binding(
        OxygenBindingRequest(carrier=OxygenCarrierType.MYOGLOBIN)
    )

    assert normal.hill_coefficient_n == 2.8
    assert acidic.p50_mmhg > normal.p50_mmhg
    assert acidic.active_muscle_saturation_pct < normal.active_muscle_saturation_pct
    assert myoglobin.hill_coefficient_n == 1.0
    assert myoglobin.p50_mmhg < 5.0
    assert myoglobin.resting_tissue_saturation_pct > 90.0


def test_enzyme_inhibition_mathematical_signatures():
    service = BioinorganicService()
    comp = service.simulate_enzyme_kinetics(
        EnzymeKineticsRequest(
            vmax_um_min=120.0,
            km_mm=4.0,
            inhibition_mode=InhibitionMode.COMPETITIVE,
            inhibitor_conc_mm=3.0,
            ki_mm=1.5,
        )
    )
    # alpha = 1 + 3/1.5 = 3 -> Vmax unchanged (120), Km_app = 12.0
    assert math.isclose(comp.apparent_vmax_um_min, 120.0)
    assert math.isclose(comp.apparent_km_mm, 12.0)

    noncomp = service.simulate_enzyme_kinetics(
        EnzymeKineticsRequest(
            vmax_um_min=120.0,
            km_mm=4.0,
            inhibition_mode=InhibitionMode.NONCOMPETITIVE,
            inhibitor_conc_mm=3.0,
            ki_mm=1.5,
        )
    )
    # alpha = alpha' = 3 -> Km unchanged (4.0), Vmax_app = 40.0
    assert math.isclose(noncomp.apparent_vmax_um_min, 40.0)
    assert math.isclose(noncomp.apparent_km_mm, 4.0)
