"""Integration tests for Atmospheric Chemistry & Aerosol Microphysics API endpoints (PR #059)."""

from starlette.testclient import TestClient
from services.chemistry.app.server import app

client = TestClient(app)


class TestAtmosphericAerosolApi:
    def test_get_catalog_endpoint(self):
        res = client.get("/api/v1/chemistry/atmospheric-aerosol/catalog")
        assert res.status_code == 200
        data = res.json()
        assert "regimes" in data
        assert len(data["regimes"]) >= 5

    def test_size_distribution_endpoint(self):
        res = client.post(
            "/api/v1/chemistry/atmospheric-aerosol/size-distribution",
            json={
                "regime_id": "urban_polluted",
                "temperature_k": 298.15,
                "relative_humidity_pct": 65.0,
                "bins_count": 50,
            },
        )
        assert res.status_code == 200
        data = res.json()["result"]
        assert len(data["distribution_curve"]) == 50
        assert data["pm25_ug_m3"] > 0.0
        assert data["koschmieder_visibility_km"] > 0.0

    def test_coagulation_nucleation_endpoint(self):
        res = client.post(
            "/api/v1/chemistry/atmospheric-aerosol/coagulation-nucleation",
            json={
                "regime_id": "urban_polluted",
                "h2so4_vapor_cm3": 2.5e7,
                "nh3_ppb": 2.5,
                "duration_hours": 6.0,
                "steps_count": 12,
            },
        )
        assert res.status_code == 200
        data = res.json()["result"]
        assert len(data["trajectory"]) == 13
        assert data["coagulation_kernel_scav_cm3_s"] > 0.0

    def test_gas_particle_partitioning_endpoint(self):
        res = client.post(
            "/api/v1/chemistry/atmospheric-aerosol/gas-particle-partitioning",
            json={
                "total_sulfate_ug_m3": 6.0,
                "total_nitrate_ug_m3": 15.0,
                "total_ammonium_ug_m3": 8.0,
                "temperature_k": 288.15,
                "relative_humidity_pct": 75.0,
            },
        )
        assert res.status_code == 200
        data = res.json()["result"]
        assert data["particulate_no3_ug_m3"] > 0.0
        assert data["hygroscopic_growth_factor"] > 1.0

    def test_validation_and_unknown_regime(self):
        bad_rh = client.post(
            "/api/v1/chemistry/atmospheric-aerosol/size-distribution",
            json={"regime_id": "urban_polluted", "relative_humidity_pct": 120.0},
        )
        assert bad_rh.status_code == 422

        unknown_regime = client.post(
            "/api/v1/chemistry/atmospheric-aerosol/size-distribution",
            json={"regime_id": "nonexistent_regime", "relative_humidity_pct": 50.0},
        )
        assert unknown_regime.status_code == 400
