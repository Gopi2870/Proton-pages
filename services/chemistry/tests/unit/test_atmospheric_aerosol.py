"""Unit tests for Atmospheric Chemistry & Aerosol Microphysics Engine (PR #059)."""

import pytest
from services.chemistry.app.schemas.atmospheric_aerosol import (
    CoagulationNucleationRequest,
    GasParticlePartitioningRequest,
    SizeDistributionRequest,
)
from services.chemistry.app.services.atmospheric_aerosol_service import AtmosphericAerosolEngine


class TestAtmosphericAerosolEngine:
    def test_catalog_contains_curated_regimes(self):
        catalog = AtmosphericAerosolEngine.get_catalog()
        assert len(catalog.regimes) >= 5
        ids = {r.id for r in catalog.regimes}
        assert "urban_polluted" in ids
        assert "marine_clean" in ids
        assert "stratospheric_sulfate" in ids

    def test_cunningham_slip_and_brownian_kernel(self):
        # Smaller particles have larger Cunningham slip factors
        cc_10nm = AtmosphericAerosolEngine.cunningham_slip_factor(10e-9, 298.15)
        cc_1000nm = AtmosphericAerosolEngine.cunningham_slip_factor(1000e-9, 298.15)
        assert cc_10nm > cc_1000nm > 1.0

        # Asymmetric scavenging K(14 nm, 200 nm) > self-coagulation K(14 nm, 14 nm)
        k_self = AtmosphericAerosolEngine.brownian_coagulation_kernel_cm3_s(14.0, 14.0)
        k_scav = AtmosphericAerosolEngine.brownian_coagulation_kernel_cm3_s(14.0, 200.0)
        assert k_scav > k_self > 0.0

    def test_size_distribution_pm_ordering_and_hygroscopic_growth(self):
        dry_req = SizeDistributionRequest(regime_id="urban_polluted", relative_humidity_pct=20.0)
        wet_req = SizeDistributionRequest(regime_id="urban_polluted", relative_humidity_pct=85.0)

        dry_res = AtmosphericAerosolEngine.compute_size_distribution(dry_req).result
        wet_res = AtmosphericAerosolEngine.compute_size_distribution(wet_req).result

        assert 0.0 < dry_res.pm1_ug_m3 <= dry_res.pm25_ug_m3 <= dry_res.pm10_ug_m3
        assert wet_res.hygroscopic_growth_factor > dry_res.hygroscopic_growth_factor
        assert wet_res.extinction_coeff_Mm_inv > dry_res.extinction_coeff_Mm_inv
        assert wet_res.koschmieder_visibility_km < dry_res.koschmieder_visibility_km

    def test_coagulation_and_nucleation_trajectory(self):
        req = CoagulationNucleationRequest(
            regime_id="continental_background",
            h2so4_vapor_cm3=3.0e7,
            nh3_ppb=3.5,
            duration_hours=10.0,
            steps_count=20,
        )
        res = AtmosphericAerosolEngine.simulate_coagulation_and_nucleation(req).result
        assert res.initial_nucleation_rate_cm3_s > 0.0
        assert res.condensation_sink_s_inv > 0.0
        assert len(res.trajectory) == 21
        assert res.trajectory[0].time_hours == 0.0
        assert res.trajectory[-1].time_hours == 10.0

    def test_gas_particle_partitioning_acidic_vs_ammonia_rich(self):
        # Sulfate-rich acidic regime (R < 2) prevents particulate NH4NO3 formation
        acidic = AtmosphericAerosolEngine.solve_gas_particle_partitioning(
            GasParticlePartitioningRequest(
                total_sulfate_ug_m3=15.0,
                total_nitrate_ug_m3=12.0,
                total_ammonium_ug_m3=2.0,
                temperature_k=285.0,
                relative_humidity_pct=70.0,
            )
        ).result
        assert acidic.sulfate_neutralization_ratio < 2.0
        assert acidic.particulate_no3_ug_m3 == 0.0

        # Ammonia-rich cold humid regime promotes particulate NH4NO3
        nh3_rich = AtmosphericAerosolEngine.solve_gas_particle_partitioning(
            GasParticlePartitioningRequest(
                total_sulfate_ug_m3=5.0,
                total_nitrate_ug_m3=20.0,
                total_ammonium_ug_m3=10.0,
                temperature_k=280.0,
                relative_humidity_pct=80.0,
            )
        ).result
        assert nh3_rich.sulfate_neutralization_ratio > 2.0
        assert nh3_rich.particulate_no3_ug_m3 > 0.0
        assert nh3_rich.inorganic_pm25_wet_ug_m3 > nh3_rich.inorganic_pm25_dry_ug_m3
        assert len(nh3_rich.kohler_growth_curve) == 9
