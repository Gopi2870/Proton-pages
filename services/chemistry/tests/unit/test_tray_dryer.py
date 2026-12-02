from app.models.tray_dryer import TrayDryerRequest
from app.services.tray_dryer_service import TrayDryerService


def test_tray_dryer_constant_and_falling_rate_times():
    req = TrayDryerRequest(
        dry_solid_mass_kg=50.0,
        drying_area_m2=4.0,
        initial_moisture_x0=0.35,
        critical_moisture_xc=0.15,
        equilibrium_moisture_xstar=0.02,
        final_moisture_xf=0.04,
        constant_rate_nc_kg_m2_h=1.8,
    )
    res = TrayDryerService.simulate(req)
    assert res.constant_rate_time_h > 0
    assert res.falling_rate_time_h > 0
    assert abs(res.total_drying_time_h - (res.constant_rate_time_h + res.falling_rate_time_h)) < 0.01
    assert abs(res.water_removed_kg - 15.5) < 0.1
    assert len(res.curve) == 13
