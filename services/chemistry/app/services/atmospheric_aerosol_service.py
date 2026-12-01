"""Atmospheric Chemistry & Aerosol Microphysics Simulation Engine (PR #059)."""

import math
from typing import Any, Dict, List, Tuple
from app.models.atmospheric_aerosol import (
    AerosolModeSpec,
    AerosolPresetRegime,
    CoagulationNucleationResult,
    CoagulationTrajectoryPoint,
    GasParticlePartitioningResult,
    HygroscopicGrowthPoint,
    SizeDistributionPoint,
    SizeDistributionResult,
)
from app.schemas.atmospheric_aerosol import (
    AtmosphericCatalogResponse,
    CoagulationNucleationRequest,
    CoagulationNucleationResponse,
    GasParticlePartitioningRequest,
    GasParticlePartitioningResponse,
    SizeDistributionRequest,
    SizeDistributionResponse,
)

# Physical constants
K_BOLTZMANN = 1.380649e-23  # J / K
R_GAS = 8.314462618  # J / (mol K)
AVOGADRO = 6.02214076e23

# Molar masses [g / mol]
M_SO4 = 96.06
M_NO3 = 62.0049
M_NH4 = 18.0385
M_HNO3 = 63.0128
M_NH3 = 17.0305
M_H2SO4 = 98.079

# Curated atmospheric aerosol regimes (Seinfeld & Pandis, Atmospheric Chemistry & Physics)
CURATED_AEROSOL_REGIMES: Dict[str, Dict[str, Any]] = {
    "urban_polluted": {
        "id": "urban_polluted",
        "name": "Urban Polluted Megacity Plume",
        "environment": "Urban Boundary Layer",
        "modes": [
            {"mode_name": "nucleation", "number_conc_cm3": 32000.0, "geometric_mean_diameter_nm": 14.0, "geometric_std_dev": 1.75},
            {"mode_name": "aitken", "number_conc_cm3": 24000.0, "geometric_mean_diameter_nm": 45.0, "geometric_std_dev": 1.65},
            {"mode_name": "accumulation", "number_conc_cm3": 5200.0, "geometric_mean_diameter_nm": 175.0, "geometric_std_dev": 1.60},
            {"mode_name": "coarse", "number_conc_cm3": 4.2, "geometric_mean_diameter_nm": 2400.0, "geometric_std_dev": 2.10},
        ],
        "density_g_cm3": 1.55,
        "kappa_hygroscopicity": 0.35,
        "refractive_index_real": 1.50,
        "single_scattering_albedo": 0.87,
        "sulfate_ug_m3": 10.5,
        "nitrate_ug_m3": 14.2,
        "ammonium_ug_m3": 7.8,
        "organic_ug_m3": 22.0,
        "description": "High-number nucleation & Aitken traffic emissions coupled with secondary inorganic sulfate/nitrate accumulation.",
    },
    "marine_clean": {
        "id": "marine_clean",
        "name": "Remote Marine Boundary Layer",
        "environment": "Open Ocean",
        "modes": [
            {"mode_name": "nucleation", "number_conc_cm3": 180.0, "geometric_mean_diameter_nm": 16.0, "geometric_std_dev": 1.55},
            {"mode_name": "aitken", "number_conc_cm3": 290.0, "geometric_mean_diameter_nm": 52.0, "geometric_std_dev": 1.60},
            {"mode_name": "accumulation", "number_conc_cm3": 140.0, "geometric_mean_diameter_nm": 195.0, "geometric_std_dev": 1.50},
            {"mode_name": "coarse", "number_conc_cm3": 6.5, "geometric_mean_diameter_nm": 2800.0, "geometric_std_dev": 2.00},
        ],
        "density_g_cm3": 1.85,
        "kappa_hygroscopicity": 0.95,
        "refractive_index_real": 1.48,
        "single_scattering_albedo": 0.98,
        "sulfate_ug_m3": 1.8,
        "nitrate_ug_m3": 0.4,
        "ammonium_ug_m3": 0.5,
        "organic_ug_m3": 0.6,
        "description": "Clean marine air dominated by hygroscopic sea-salt coarse spray and DMS-derived non-sea-salt sulfate accumulation.",
    },
    "continental_background": {
        "id": "continental_background",
        "name": "Rural Continental Background",
        "environment": "Forested Continental",
        "modes": [
            {"mode_name": "nucleation", "number_conc_cm3": 1200.0, "geometric_mean_diameter_nm": 15.0, "geometric_std_dev": 1.65},
            {"mode_name": "aitken", "number_conc_cm3": 2100.0, "geometric_mean_diameter_nm": 58.0, "geometric_std_dev": 1.70},
            {"mode_name": "accumulation", "number_conc_cm3": 980.0, "geometric_mean_diameter_nm": 165.0, "geometric_std_dev": 1.55},
            {"mode_name": "coarse", "number_conc_cm3": 1.1, "geometric_mean_diameter_nm": 2600.0, "geometric_std_dev": 2.05},
        ],
        "density_g_cm3": 1.45,
        "kappa_hygroscopicity": 0.28,
        "refractive_index_real": 1.51,
        "single_scattering_albedo": 0.93,
        "sulfate_ug_m3": 3.4,
        "nitrate_ug_m3": 2.1,
        "ammonium_ug_m3": 1.7,
        "organic_ug_m3": 7.5,
        "description": "Biogenic secondary organic aerosol (SOA) from monoterpene/isoprene oxidation mixed with aged regional sulfate.",
    },
    "biomass_burning_plume": {
        "id": "biomass_burning_plume",
        "name": "Wildfire & Biomass Burning Smoke",
        "environment": "Aged Smoke Plume",
        "modes": [
            {"mode_name": "aitken", "number_conc_cm3": 11500.0, "geometric_mean_diameter_nm": 75.0, "geometric_std_dev": 1.60},
            {"mode_name": "accumulation", "number_conc_cm3": 14800.0, "geometric_mean_diameter_nm": 215.0, "geometric_std_dev": 1.48},
            {"mode_name": "coarse", "number_conc_cm3": 5.8, "geometric_mean_diameter_nm": 2900.0, "geometric_std_dev": 2.00},
        ],
        "density_g_cm3": 1.35,
        "kappa_hygroscopicity": 0.14,
        "refractive_index_real": 1.55,
        "single_scattering_albedo": 0.82,
        "sulfate_ug_m3": 2.8,
        "nitrate_ug_m3": 4.5,
        "ammonium_ug_m3": 2.2,
        "organic_ug_m3": 68.0,
        "description": "Optically thick smoke plume dominated by aged accumulation-mode carbonaceous organics and black carbon.",
    },
    "stratospheric_sulfate": {
        "id": "stratospheric_sulfate",
        "name": "Stratospheric Junge Sulfate Layer",
        "environment": "Lower Stratosphere (20 km)",
        "modes": [
            {"mode_name": "aitken", "number_conc_cm3": 12.0, "geometric_mean_diameter_nm": 68.0, "geometric_std_dev": 1.50},
            {"mode_name": "accumulation", "number_conc_cm3": 18.0, "geometric_mean_diameter_nm": 280.0, "geometric_std_dev": 1.42},
        ],
        "density_g_cm3": 1.68,
        "kappa_hygroscopicity": 0.72,
        "refractive_index_real": 1.44,
        "single_scattering_albedo": 0.999,
        "sulfate_ug_m3": 0.65,
        "nitrate_ug_m3": 0.05,
        "ammonium_ug_m3": 0.02,
        "organic_ug_m3": 0.02,
        "description": "Volcanic/COS-derived aqueous H2SO4 droplets controlling stratospheric albedo and heterogeneous ozone chemistry.",
    },
}


class AtmosphericAerosolEngine:
    """Deterministic aerosol microphysics, coagulation, partitioning, and optics engine."""

    @classmethod
    def get_catalog(cls) -> AtmosphericCatalogResponse:
        regimes = [
            AerosolPresetRegime(
                id=data["id"],
                name=data["name"],
                environment=data["environment"],
                modes=[AerosolModeSpec(**m) for m in data["modes"]],
                density_g_cm3=data["density_g_cm3"],
                kappa_hygroscopicity=data["kappa_hygroscopicity"],
                refractive_index_real=data["refractive_index_real"],
                single_scattering_albedo=data["single_scattering_albedo"],
                sulfate_ug_m3=data["sulfate_ug_m3"],
                nitrate_ug_m3=data["nitrate_ug_m3"],
                ammonium_ug_m3=data["ammonium_ug_m3"],
                organic_ug_m3=data["organic_ug_m3"],
                description=data["description"],
            )
            for data in CURATED_AEROSOL_REGIMES.values()
        ]
        return AtmosphericCatalogResponse(regimes=regimes)

    @staticmethod
    def air_viscosity_pa_s(temperature_k: float) -> float:
        """Sutherland's formula for dynamic viscosity of dry air [Pa s]."""
        t0 = 291.15
        mu0 = 1.827e-5
        c_suth = 120.0
        return mu0 * ((t0 + c_suth) / (temperature_k + c_suth)) * ((temperature_k / t0) ** 1.5)

    @staticmethod
    def air_mean_free_path_m(temperature_k: float, pressure_hpa: float = 1013.25) -> float:
        """Mean free path of air molecules [m] from kinetic theory."""
        mu = AtmosphericAerosolEngine.air_viscosity_pa_s(temperature_k)
        p_pa = pressure_hpa * 100.0
        m_air_kg = 0.0289647 / AVOGADRO
        return (mu / p_pa) * math.sqrt((math.pi * K_BOLTZMANN * temperature_k) / (2.0 * m_air_kg))

    @staticmethod
    def cunningham_slip_factor(diameter_m: float, temperature_k: float, pressure_hpa: float = 1013.25) -> float:
        """Cunningham slip correction factor C_c(Kn) for Knudsen regime transitions."""
        lam = AtmosphericAerosolEngine.air_mean_free_path_m(temperature_k, pressure_hpa)
        kn = (2.0 * lam) / max(1e-10, diameter_m)
        return 1.0 + kn * (1.257 + 0.4 * math.exp(-1.1 / max(1e-9, kn)))

    @staticmethod
    def brownian_coagulation_kernel_cm3_s(
        d1_nm: float,
        d2_nm: float,
        temperature_k: float = 293.15,
        pressure_hpa: float = 1013.25,
        density_g_cm3: float = 1.5,
    ) -> float:
        """Fuchs (1964) transition-regime Brownian coagulation kernel K(D1, D2) [cm^3 s^-1]."""
        d1 = d1_nm * 1e-9
        d2 = d2_nm * 1e-9
        rho_kg_m3 = density_g_cm3 * 1000.0
        mu = AtmosphericAerosolEngine.air_viscosity_pa_s(temperature_k)

        cc1 = AtmosphericAerosolEngine.cunningham_slip_factor(d1, temperature_k, pressure_hpa)
        cc2 = AtmosphericAerosolEngine.cunningham_slip_factor(d2, temperature_k, pressure_hpa)

        diff1 = (K_BOLTZMANN * temperature_k * cc1) / (3.0 * math.pi * mu * d1)
        diff2 = (K_BOLTZMANN * temperature_k * cc2) / (3.0 * math.pi * mu * d2)

        m1 = (math.pi / 6.0) * rho_kg_m3 * (d1 ** 3)
        m2 = (math.pi / 6.0) * rho_kg_m3 * (d2 ** 3)

        c1 = math.sqrt((8.0 * K_BOLTZMANN * temperature_k) / (math.pi * m1))
        c2 = math.sqrt((8.0 * K_BOLTZMANN * temperature_k) / (math.pi * m2))

        l1 = (8.0 * diff1) / (math.pi * c1)
        l2 = (8.0 * diff2) / (math.pi * c2)

        g1 = (((d1 + l1) ** 3 - (d1 ** 2 + l1 ** 2) ** 1.5) / (3.0 * d1 * l1)) - d1
        g2 = (((d2 + l2) ** 3 - (d2 ** 2 + l2 ** 2) ** 1.5) / (3.0 * d2 * l2)) - d2

        d_sum = d1 + d2
        diff_sum = diff1 + diff2
        g_comb = math.sqrt(g1 ** 2 + g2 ** 2)
        c_comb = math.sqrt(c1 ** 2 + c2 ** 2)

        beta = 1.0 / ((d_sum / (d_sum + 2.0 * g_comb)) + ((8.0 * diff_sum) / (c_comb * d_sum)))
        kernel_m3_s = 2.0 * math.pi * d_sum * diff_sum * beta
        return kernel_m3_s * 1e6  # Convert m^3 s^-1 -> cm^3 s^-1

    @staticmethod
    def kappa_kohler_growth_factor(relative_humidity_pct: float, kappa: float) -> float:
        """
        Petters & Kreidenweis (2007) single-parameter kappa-Kohler hygroscopic growth factor:
        gf = (1 + kappa * (aw / (1 - aw)))^(1/3), neglecting Kelvin curvature for accumulation particles.
        """
        aw = max(0.01, min(0.98, relative_humidity_pct / 100.0))
        return (1.0 + kappa * (aw / (1.0 - aw))) ** (1.0 / 3.0)

    @staticmethod
    def _lognormal_dn_dlogdp(dp_nm: float, n_i: float, dg_nm: float, sigma_g: float) -> float:
        """Evaluate dN / d(log10 Dp) [cm^-3] for a single lognormal mode."""
        if n_i <= 0.0 or dp_nm <= 0.0:
            return 0.0
        ln10 = math.log(10.0)
        log_sg = math.log10(sigma_g)
        exponent = -((math.log10(dp_nm) - math.log10(dg_nm)) ** 2) / (2.0 * (log_sg ** 2))
        return (n_i / (math.sqrt(2.0 * math.pi) * log_sg)) * math.exp(exponent)

    @classmethod
    def compute_size_distribution(cls, request: SizeDistributionRequest) -> SizeDistributionResponse:
        """Evaluate multimodal lognormal number/surface/volume distributions, PM metrics, and optical extinction."""
        regime_data = CURATED_AEROSOL_REGIMES.get(request.regime_id)
        if not regime_data:
            raise ValueError(f"Unknown atmospheric aerosol regime '{request.regime_id}'.")

        modes = request.custom_modes or [AerosolModeSpec(**m) for m in regime_data["modes"]]
        density = request.density_g_cm3 if request.density_g_cm3 is not None else regime_data["density_g_cm3"]
        kappa = request.kappa_hygroscopicity if request.kappa_hygroscopicity is not None else regime_data["kappa_hygroscopicity"]
        ssa = regime_data["single_scattering_albedo"]

        gf = cls.kappa_kohler_growth_factor(request.relative_humidity_pct, kappa)

        # Log-spaced diameter grid from 3 nm to 10,000 nm (10 um)
        log_min = math.log10(3.0)
        log_max = math.log10(10000.0)
        bins = request.bins_count
        dlogdp = (log_max - log_min) / (bins - 1)

        curve: List[SizeDistributionPoint] = []
        total_n = 0.0
        total_s = 0.0
        total_v = 0.0
        pm1_vol = 0.0
        pm25_vol = 0.0
        pm10_vol = 0.0
        sigma_scat_550 = 0.0
        sigma_scat_450 = 0.0

        # Wet density blends dry particle density with water (1.0 g/cm^3)
        wet_density = (density + (gf ** 3 - 1.0) * 1.0) / (gf ** 3)

        for i in range(bins):
            dp_wet = 10.0 ** (log_min + i * dlogdp)
            dn_dlog = 0.0
            for m in modes:
                # Apply hygroscopic diameter growth D_wet = gf * D_dry
                dn_dlog += cls._lognormal_dn_dlogdp(
                    dp_wet,
                    m.number_conc_cm3,
                    m.geometric_mean_diameter_nm * gf,
                    m.geometric_std_dev,
                )

            dp_um = dp_wet * 1e-3
            ds_dlog = dn_dlog * math.pi * (dp_um ** 2)
            dv_dlog = dn_dlog * (math.pi / 6.0) * (dp_um ** 3)

            curve.append(
                SizeDistributionPoint(
                    diameter_nm=round(dp_wet, 2),
                    dn_dlogdp_cm3=round(dn_dlog, 2),
                    ds_dlogdp_um2_cm3=round(ds_dlog, 4),
                    dv_dlogdp_um3_cm3=round(dv_dlog, 6),
                )
            )

            # Trapezoidal weights
            weight = dlogdp * (0.5 if i in (0, bins - 1) else 1.0)
            total_n += dn_dlog * weight
            total_s += ds_dlog * weight
            dv_bin = dv_dlog * weight
            total_v += dv_bin

            if dp_wet <= 1000.0:
                pm1_vol += dv_bin
            if dp_wet <= 2500.0:
                pm25_vol += dv_bin
            if dp_wet <= 10000.0:
                pm10_vol += dv_bin

            # Anomalous diffraction Mie scattering efficiency Q_scat approximation
            for lam_nm, accum in ((550.0, "550"), (450.0, "450")):
                x = (math.pi * dp_wet) / lam_nm
                rho_opt = 2.0 * x * (regime_data["refractive_index_real"] - 1.0)
                q_scat = 2.0 - (4.0 / max(1e-6, rho_opt)) * math.sin(rho_opt) + (4.0 / (max(1e-6, rho_opt) ** 2)) * (1.0 - math.cos(rho_opt)) if rho_opt > 0.08 else (8.0 / 3.0) * (x ** 4) * (((regime_data["refractive_index_real"] ** 2 - 1.0) / (regime_data["refractive_index_real"] ** 2 + 2.0)) ** 2)
                # Area in um^2/cm^3 -> 1 um^2/cm^3 = 1e-6 m^-1 = 1 Mm^-1
                ds_bin_mm_inv = 0.25 * (ds_dlog * weight) * min(3.8, max(0.0, q_scat))
                if accum == "550":
                    sigma_scat_550 += ds_bin_mm_inv
                else:
                    sigma_scat_450 += ds_bin_mm_inv

        # 1 um^3/cm^3 at 1 g/cm^3 = 1 ug/m^3
        pm1 = pm1_vol * wet_density
        pm25 = pm25_vol * wet_density
        pm10 = pm10_vol * wet_density

        d_eff_nm = ((6.0 * total_v) / max(1e-9, total_s)) * 1000.0
        ext_550 = sigma_scat_550 / max(0.1, ssa)
        angstrom = -math.log(max(1e-6, sigma_scat_450) / max(1e-6, sigma_scat_550)) / math.log(450.0 / 550.0)
        # Koschmieder visibility Lv = 3.912 / b_ext (b_ext in km^-1 = Mm^-1 * 1e-3)
        visibility_km = min(300.0, 3.912 / max(1e-5, ext_550 * 1e-3))

        notes = (
            f"Simulated 4-mode lognormal aerosol spectrum for {regime_data['name']} at RH = {request.relative_humidity_pct:.1f}% "
            f"(kappa = {kappa:.2f}, hygroscopic growth factor gf = {gf:.3f}). "
            f"PM2.5 = {pm25:.2f} ug/m^3, optical extinction at 550 nm = {ext_550:.1f} Mm^-1 "
            f"(Koschmieder visual range ~ {visibility_km:.1f} km)."
        )

        return SizeDistributionResponse(
            result=SizeDistributionResult(
                regime_name=regime_data["name"],
                temperature_k=request.temperature_k,
                relative_humidity_pct=request.relative_humidity_pct,
                hygroscopic_growth_factor=round(gf, 4),
                total_number_cm3=round(total_n, 1),
                total_surface_area_um2_cm3=round(total_s, 2),
                total_volume_um3_cm3=round(total_v, 3),
                pm1_ug_m3=round(pm1, 2),
                pm25_ug_m3=round(pm25, 2),
                pm10_ug_m3=round(pm10, 2),
                effective_diameter_nm=round(d_eff_nm, 1),
                extinction_coeff_Mm_inv=round(ext_550, 2),
                scattering_coeff_Mm_inv=round(sigma_scat_550, 2),
                angstrom_exponent=round(angstrom, 3),
                koschmieder_visibility_km=round(visibility_km, 2),
                distribution_curve=curve,
                scientific_notes=notes,
            )
        )

    @classmethod
    def simulate_coagulation_and_nucleation(
        cls,
        request: CoagulationNucleationRequest,
    ) -> CoagulationNucleationResponse:
        """
        Simulate ternary H2SO4-NH3-H2O nucleation coupled with modal Brownian coagulation
        and condensational scavenging onto pre-existing Aitken and accumulation modes.
        """
        regime_data = CURATED_AEROSOL_REGIMES.get(request.regime_id)
        if not regime_data:
            raise ValueError(f"Unknown atmospheric aerosol regime '{request.regime_id}'.")

        mode_map = {m["mode_name"]: m for m in regime_data["modes"]}
        n_nuc = mode_map.get("nucleation", {}).get("number_conc_cm3", 500.0)
        d_nuc = mode_map.get("nucleation", {}).get("geometric_mean_diameter_nm", 14.0)
        n_ait = mode_map.get("aitken", {}).get("number_conc_cm3", 2000.0)
        d_ait = mode_map.get("aitken", {}).get("geometric_mean_diameter_nm", 55.0)
        n_acc = mode_map.get("accumulation", {}).get("number_conc_cm3", 1000.0)
        d_acc = mode_map.get("accumulation", {}).get("geometric_mean_diameter_nm", 180.0)
        density = regime_data["density_g_cm3"]

        # Fuchs-Sutugin coagulation kernels [cm^3 s^-1]
        k_nuc_nuc = cls.brownian_coagulation_kernel_cm3_s(d_nuc, d_nuc, request.temperature_k, request.pressure_hpa, density)
        k_nuc_ait = cls.brownian_coagulation_kernel_cm3_s(d_nuc, d_ait, request.temperature_k, request.pressure_hpa, density)
        k_nuc_acc = cls.brownian_coagulation_kernel_cm3_s(d_nuc, d_acc, request.temperature_k, request.pressure_hpa, density)
        k_ait_ait = cls.brownian_coagulation_kernel_cm3_s(d_ait, d_ait, request.temperature_k, request.pressure_hpa, density)
        k_ait_acc = cls.brownian_coagulation_kernel_cm3_s(d_ait, d_acc, request.temperature_k, request.pressure_hpa, density)
        k_acc_acc = cls.brownian_coagulation_kernel_cm3_s(d_acc, d_acc, request.temperature_k, request.pressure_hpa, density)

        # Condensation sink CS [s^-1] of H2SO4 vapor (D_v ~ 0.08 cm^2 s^-1) onto pre-existing aerosol surface
        d_v_cm2_s = 0.08 * ((request.temperature_k / 298.15) ** 1.75) * (1013.25 / request.pressure_hpa)
        cs_s_inv = 2.0 * math.pi * d_v_cm2_s * (
            n_nuc * (d_nuc * 1e-7) + n_ait * (d_ait * 1e-7) + n_acc * (d_acc * 1e-7)
        )

        # Ternary H2SO4-NH3-H2O nucleation rate J_nuc [cm^-3 s^-1] (Dunne et al. 2016 / Merikanto parameterization)
        # Sensitive to [H2SO4]^p, [NH3], RH, and inverse temperature barrier
        t_factor = math.exp(0.055 * (298.15 - request.temperature_k))
        rh_factor = 0.4 + 0.012 * request.relative_humidity_pct
        nh3_factor = (request.nh3_ppb / (0.3 + request.nh3_ppb)) ** 0.7
        h2so4_scaled = request.h2so4_vapor_cm3 / 1.0e7
        j_nuc_0 = 1.8 * (h2so4_scaled ** 2.2) * nh3_factor * rh_factor * t_factor * math.exp(-cs_s_inv / 0.05)

        total_seconds = request.duration_hours * 3600.0
        dt = total_seconds / request.steps_count
        substeps = max(20, int(math.ceil(dt / 30.0)))
        dt_sub = dt / substeps

        n_init_total = max(1.0, n_nuc + n_ait + n_acc)
        t_coag_hr = (2.0 / max(1e-18, k_nuc_nuc * n_init_total)) / 3600.0

        def mean_diam(nn: float, na: float, nc: float) -> float:
            tot = max(1e-9, nn + na + nc)
            return (nn * d_nuc + na * d_ait + nc * d_acc) / tot

        trajectory: List[CoagulationTrajectoryPoint] = [
            CoagulationTrajectoryPoint(
                time_hours=0.0,
                nucleation_cm3=round(n_nuc, 1),
                aitken_cm3=round(n_ait, 1),
                accumulation_cm3=round(n_acc, 1),
                total_number_cm3=round(n_nuc + n_ait + n_acc, 1),
                mean_diameter_nm=round(mean_diam(n_nuc, n_ait, n_acc), 2),
                nucleation_rate_cm3_s=round(j_nuc_0, 4),
            )
        ]

        cur_time_hr = 0.0
        for _ in range(request.steps_count):
            for _ in range(substeps):
                # Updated condensation sink & nucleation rate
                cs_curr = 2.0 * math.pi * d_v_cm2_s * (
                    n_nuc * (d_nuc * 1e-7) + n_ait * (d_ait * 1e-7) + n_acc * (d_acc * 1e-7)
                )
                j_curr = 1.8 * (h2so4_scaled ** 2.2) * nh3_factor * rh_factor * t_factor * math.exp(-cs_curr / 0.05)

                dn_nuc = j_curr - 0.5 * k_nuc_nuc * (n_nuc ** 2) - k_nuc_ait * n_nuc * n_ait - k_nuc_acc * n_nuc * n_acc
                # Self-coagulation of nucleation particles promotes growth into Aitken mode
                dn_ait = 0.25 * k_nuc_nuc * (n_nuc ** 2) - 0.5 * k_ait_ait * (n_ait ** 2) - k_ait_acc * n_ait * n_acc
                dn_acc = 0.25 * k_ait_ait * (n_ait ** 2) - 0.5 * k_acc_acc * (n_acc ** 2)

                n_nuc = max(0.0, n_nuc + dn_nuc * dt_sub)
                n_ait = max(0.0, n_ait + dn_ait * dt_sub)
                n_acc = max(0.0, n_acc + dn_acc * dt_sub)

            cur_time_hr += dt / 3600.0
            cs_step = 2.0 * math.pi * d_v_cm2_s * (
                n_nuc * (d_nuc * 1e-7) + n_ait * (d_ait * 1e-7) + n_acc * (d_acc * 1e-7)
            )
            j_step = 1.8 * (h2so4_scaled ** 2.2) * nh3_factor * rh_factor * t_factor * math.exp(-cs_step / 0.05)
            trajectory.append(
                CoagulationTrajectoryPoint(
                    time_hours=round(cur_time_hr, 2),
                    nucleation_cm3=round(n_nuc, 1),
                    aitken_cm3=round(n_ait, 1),
                    accumulation_cm3=round(n_acc, 1),
                    total_number_cm3=round(n_nuc + n_ait + n_acc, 1),
                    mean_diameter_nm=round(mean_diam(n_nuc, n_ait, n_acc), 2),
                    nucleation_rate_cm3_s=round(j_step, 4),
                )
            )

        final_total = n_nuc + n_ait + n_acc
        decay_frac = max(0.0, (n_init_total - final_total) / n_init_total)

        summary = (
            f"Ternary H2SO4-NH3-H2O nucleation rate J0 = {j_nuc_0:.3f} cm^-3 s^-1 against "
            f"condensation sink CS = {cs_s_inv:.4f} s^-1. Scavenging kernel K(nuc, acc) = "
            f"{k_nuc_acc:.2e} cm^3 s^-1 drives modal coalescence over {request.duration_hours:.1f} h."
        )

        return CoagulationNucleationResponse(
            result=CoagulationNucleationResult(
                temperature_k=request.temperature_k,
                pressure_hpa=request.pressure_hpa,
                h2so4_vapor_cm3=request.h2so4_vapor_cm3,
                nh3_ppb=request.nh3_ppb,
                relative_humidity_pct=request.relative_humidity_pct,
                initial_nucleation_rate_cm3_s=round(j_nuc_0, 4),
                coagulation_kernel_self_cm3_s=k_nuc_nuc,
                coagulation_kernel_scav_cm3_s=k_nuc_acc,
                condensation_sink_s_inv=round(cs_s_inv, 5),
                characteristic_coag_timescale_hr=round(t_coag_hr, 2),
                final_total_number_cm3=round(final_total, 1),
                number_decay_fraction=round(decay_frac, 4),
                trajectory=trajectory,
                microphysics_summary=summary,
            )
        )

    @classmethod
    def solve_gas_particle_partitioning(
        cls,
        request: GasParticlePartitioningRequest,
    ) -> GasParticlePartitioningResponse:
        """
        Solve inorganic SO4-NO3-NH4 thermodynamic equilibrium (ISORROPIA-style):
        1. Sulfuric acid is non-volatile and stays in the condensed phase.
        2. Ammonia neutralizes sulfate first (NH4HSO4 then (NH4)2SO4).
        3. Excess NH3 reacts reversibly with HNO3(g) via temperature-dependent Kp(T).
        """
        t_k = request.temperature_k
        rh = request.relative_humidity_pct

        # Convert ug/m^3 -> umol/m^3
        mol_so4 = request.total_sulfate_ug_m3 / M_SO4
        mol_no3 = request.total_nitrate_ug_m3 / M_NO3
        mol_nh4 = request.total_ammonium_ug_m3 / M_NH4

        ratio_r = mol_nh4 / max(1e-9, mol_so4) if mol_so4 > 0 else (99.0 if mol_nh4 > 0 else 0.0)

        # Mozurkewich (1993) equilibrium dissociation constant Kp [ppb^2] for NH4NO3(s) <-> NH3(g) + HNO3(g)
        ln_kp = 118.87 - (24084.0 / t_k) - 6.025 * math.log(t_k)
        kp_dry_ppb2 = math.exp(ln_kp)

        # Deliquescence RH of NH4NO3 [%] (Seinfeld & Pandis)
        drh_nh4no3 = 61.8 * math.exp(852.0 * (1.0 / t_k - 1.0 / 298.15))

        # Aqueous depression of Kp above deliquescence RH
        if rh >= drh_nh4no3:
            aw = rh / 100.0
            kp_eff_ppb2 = kp_dry_ppb2 * ((1.0 - aw) ** 1.4) * 0.45
        else:
            kp_eff_ppb2 = kp_dry_ppb2

        # Convert umol/m^3 -> ppb at (T, 1 atm): 1 umol/m^3 = R * T / 101325 * 10^3 ppb ~ 24.465 * (T/298.15) ppb
        umol_to_ppb = (R_GAS * t_k / 101.325)

        if ratio_r < 1.0:
            regime = "Sulfate-Rich Acidic (H2SO4 / NH4HSO4)"
            p_nh4_mol = mol_nh4
            p_no3_mol = 0.0  # Nitric acid displaced from acidic droplets
        elif ratio_r < 2.0:
            regime = "Sulfate-Buffered Transition (NH4HSO4 / (NH4)2SO4)"
            p_nh4_mol = mol_nh4
            p_no3_mol = 0.0
        else:
            regime = "Ammonia-Rich (NH4NO3 Semi-Volatile Equilibrium)"
            free_nh3_mol = mol_nh4 - 2.0 * mol_so4
            nh3_tot_ppb = free_nh3_mol * umol_to_ppb
            hno3_tot_ppb = mol_no3 * umol_to_ppb

            # Solve (nh3_tot - x)(hno3_tot - x) = Kp_eff for particulate NH4NO3 x [ppb]
            if nh3_tot_ppb * hno3_tot_ppb <= kp_eff_ppb2:
                x_ppb = 0.0
            else:
                b_term = nh3_tot_ppb + hno3_tot_ppb
                discriminant = max(0.0, b_term ** 2 - 4.0 * (nh3_tot_ppb * hno3_tot_ppb - kp_eff_ppb2))
                x_ppb = 0.5 * (b_term - math.sqrt(discriminant))
                x_ppb = max(0.0, min(nh3_tot_ppb, hno3_tot_ppb, x_ppb))

            p_no3_mol = x_ppb / umol_to_ppb
            p_nh4_mol = 2.0 * mol_so4 + p_no3_mol

        p_so4_ug = mol_so4 * M_SO4
        p_no3_ug = p_no3_mol * M_NO3
        p_nh4_ug = p_nh4_mol * M_NH4
        gas_hno3_ug = max(0.0, (mol_no3 - p_no3_mol) * M_HNO3)
        gas_nh3_ug = max(0.0, (mol_nh4 - p_nh4_mol) * M_NH3)

        dry_pm25 = p_so4_ug + p_no3_ug + p_nh4_ug
        gf = cls.kappa_kohler_growth_factor(rh, request.kappa_hygroscopicity)
        # Bound water mass = dry_volume * (gf^3 - 1) * rho_water; assuming rho_dry ~ 1.65 g/cm^3
        water_ug = (dry_pm25 / 1.65) * (gf ** 3 - 1.0) * 1.0
        wet_pm25 = dry_pm25 + water_ug

        kohler_curve: List[HygroscopicGrowthPoint] = []
        for rh_pt in range(10, 100, 10):
            gf_pt = cls.kappa_kohler_growth_factor(float(rh_pt), request.kappa_hygroscopicity)
            wet_pt = dry_pm25 + (dry_pm25 / 1.65) * (gf_pt ** 3 - 1.0)
            kohler_curve.append(
                HygroscopicGrowthPoint(
                    relative_humidity_pct=float(rh_pt),
                    growth_factor=round(gf_pt, 4),
                    wet_diameter_nm=round(150.0 * gf_pt, 2),
                    wet_pm25_ug_m3=round(wet_pt, 2),
                )
            )

        notes = (
            f"Sulfate neutralization ratio R = {ratio_r:.2f} ({regime}). "
            f"At T = {t_k:.1f} K and RH = {rh:.1f}% (NH4NO3 DRH = {drh_nh4no3:.1f}%), "
            f"effective Kp = {kp_eff_ppb2:.2f} ppb^2 yields {p_no3_ug:.2f} ug/m^3 particulate nitrate "
            f"and {wet_pm25:.2f} ug/m^3 hydrated inorganic PM2.5."
        )

        return GasParticlePartitioningResponse(
            result=GasParticlePartitioningResult(
                temperature_k=t_k,
                relative_humidity_pct=rh,
                total_sulfate_ug_m3=round(request.total_sulfate_ug_m3, 2),
                total_nitrate_ug_m3=round(request.total_nitrate_ug_m3, 2),
                total_ammonium_ug_m3=round(request.total_ammonium_ug_m3, 2),
                sulfate_neutralization_ratio=round(min(99.0, ratio_r), 3),
                chemical_regime=regime,
                deliquescence_rh_pct=round(drh_nh4no3, 2),
                kp_nh4no3_ppb2=round(kp_eff_ppb2, 3),
                particulate_so4_ug_m3=round(p_so4_ug, 2),
                particulate_no3_ug_m3=round(p_no3_ug, 2),
                particulate_nh4_ug_m3=round(p_nh4_ug, 2),
                gas_hno3_ug_m3=round(gas_hno3_ug, 2),
                gas_nh3_ug_m3=round(gas_nh3_ug, 2),
                particulate_nitrate_fraction=round(p_no3_mol / max(1e-9, mol_no3), 4) if mol_no3 > 0 else 0.0,
                inorganic_pm25_dry_ug_m3=round(dry_pm25, 2),
                inorganic_pm25_wet_ug_m3=round(wet_pm25, 2),
                hygroscopic_growth_factor=round(gf, 4),
                kohler_growth_curve=kohler_curve,
                thermodynamic_notes=notes,
            )
        )
