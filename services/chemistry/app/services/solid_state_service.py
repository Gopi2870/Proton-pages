"""
Solid-State Materials Chemistry Engine: Varshni Bandgap Scaling, Fermi-Dirac Carrier Statistics,
Doping Charge Neutrality, and Tight-Binding E(k) Dispersion.
"""
import math
from typing import Dict, List, Optional, Tuple

from services.chemistry.app.models.solid_state import (
    BandSimulationRequest,
    BandSimulationResponse,
    DispersionPoint,
    DopingType,
    GapNature,
    SemiconductorMaterial,
)

# Physical Constants (SI)
Q_ELECTRON = 1.602176634e-19
H_PLANCK = 6.62607015e-34
K_B_J = 1.380649e-23
K_B_EV = 8.617333262e-5
M_E0 = 9.1093837015e-31
HC_EV_NM = 1239.841984


SEMICONDUCTOR_LIBRARY: Tuple[SemiconductorMaterial, ...] = (
    SemiconductorMaterial(
        id="si",
        name="Crystalline Silicon",
        formula="Si",
        crystal_structure="Diamond Cubic (Fd-3m)",
        gap_nature=GapNature.INDIRECT,
        eg_0k_ev=1.1695,
        varshni_alpha_ev_per_k=4.73e-4,
        varshni_beta_k=636.0,
        m_eff_electron=1.08,
        m_eff_hole=0.81,
        dielectric_constant=11.7,
        lattice_constant_a=5.431,
        application_notes="Dominant CMOS microelectronics & crystalline solar photovoltaics.",
    ),
    SemiconductorMaterial(
        id="ge",
        name="Germanium",
        formula="Ge",
        crystal_structure="Diamond Cubic (Fd-3m)",
        gap_nature=GapNature.INDIRECT,
        eg_0k_ev=0.7437,
        varshni_alpha_ev_per_k=4.774e-4,
        varshni_beta_k=235.0,
        m_eff_electron=0.55,
        m_eff_hole=0.37,
        dielectric_constant=16.0,
        lattice_constant_a=5.658,
        application_notes="High-mobility IR optics, gamma detectors, and SiGe heterostructures.",
    ),
    SemiconductorMaterial(
        id="gaas",
        name="Gallium Arsenide",
        formula="GaAs",
        crystal_structure="Zinc Blende (F-43m)",
        gap_nature=GapNature.DIRECT,
        eg_0k_ev=1.519,
        varshni_alpha_ev_per_k=5.405e-4,
        varshni_beta_k=204.0,
        m_eff_electron=0.067,
        m_eff_hole=0.47,
        dielectric_constant=12.9,
        lattice_constant_a=5.653,
        application_notes="High-efficiency multi-junction solar cells, NIR lasers, RF amplifiers.",
    ),
    SemiconductorMaterial(
        id="gan",
        name="Gallium Nitride",
        formula="GaN",
        crystal_structure="Wurtzite (P63mc)",
        gap_nature=GapNature.DIRECT,
        eg_0k_ev=3.510,
        varshni_alpha_ev_per_k=9.09e-4,
        varshni_beta_k=830.0,
        m_eff_electron=0.20,
        m_eff_hole=1.10,
        dielectric_constant=8.9,
        lattice_constant_a=3.189,
        application_notes="Blue/UV LEDs, high-electron-mobility power transistors (HEMT).",
    ),
    SemiconductorMaterial(
        id="inp",
        name="Indium Phosphide",
        formula="InP",
        crystal_structure="Zinc Blende (F-43m)",
        gap_nature=GapNature.DIRECT,
        eg_0k_ev=1.4236,
        varshni_alpha_ev_per_k=3.63e-4,
        varshni_beta_k=162.0,
        m_eff_electron=0.08,
        m_eff_hole=0.60,
        dielectric_constant=12.5,
        lattice_constant_a=5.869,
        application_notes="1550 nm telecom lasers and high-speed optoelectronic integrated circuits.",
    ),
    SemiconductorMaterial(
        id="cdte",
        name="Cadmium Telluride",
        formula="CdTe",
        crystal_structure="Zinc Blende (F-43m)",
        gap_nature=GapNature.DIRECT,
        eg_0k_ev=1.606,
        varshni_alpha_ev_per_k=3.1e-4,
        varshni_beta_k=108.0,
        m_eff_electron=0.11,
        m_eff_hole=0.35,
        dielectric_constant=10.2,
        lattice_constant_a=6.482,
        application_notes="Thin-film utility-scale solar photovoltaics and room-temp X-ray detectors.",
    ),
    SemiconductorMaterial(
        id="sic-4h",
        name="4H Silicon Carbide",
        formula="4H-SiC",
        crystal_structure="Hexagonal Polytype (P63mc)",
        gap_nature=GapNature.INDIRECT,
        eg_0k_ev=3.265,
        varshni_alpha_ev_per_k=6.5e-4,
        varshni_beta_k=1300.0,
        m_eff_electron=0.39,
        m_eff_hole=0.80,
        dielectric_constant=9.7,
        lattice_constant_a=3.073,
        application_notes="High-voltage traction inverters (>1.2 kV) and harsh thermal electronics.",
    ),
    SemiconductorMaterial(
        id="tio2-anatase",
        name="Titanium Dioxide (Anatase)",
        formula="TiO2",
        crystal_structure="Tetragonal (I41/amd)",
        gap_nature=GapNature.INDIRECT,
        eg_0k_ev=3.28,
        varshni_alpha_ev_per_k=3.0e-4,
        varshni_beta_k=300.0,
        m_eff_electron=1.0,
        m_eff_hole=0.80,
        dielectric_constant=48.0,
        lattice_constant_a=3.785,
        application_notes="UV photocatalysis, dye-sensitized solar photoanodes, water splitting.",
    ),
    SemiconductorMaterial(
        id="zno",
        name="Zinc Oxide",
        formula="ZnO",
        crystal_structure="Wurtzite (P63mc)",
        gap_nature=GapNature.DIRECT,
        eg_0k_ev=3.437,
        varshni_alpha_ev_per_k=8.2e-4,
        varshni_beta_k=700.0,
        m_eff_electron=0.24,
        m_eff_hole=0.59,
        dielectric_constant=8.5,
        lattice_constant_a=3.250,
        application_notes="Transparent conductive oxides (AZO), UV lasing (60 meV exciton), varistors.",
    ),
    SemiconductorMaterial(
        id="mapbi3",
        name="Methylammonium Lead Iodide Perovskite",
        formula="CH3NH3PbI3",
        crystal_structure="Tetragonal Perovskite (I4cm)",
        gap_nature=GapNature.DIRECT,
        eg_0k_ev=1.62,
        varshni_alpha_ev_per_k=2.5e-4,
        varshni_beta_k=250.0,
        m_eff_electron=0.23,
        m_eff_hole=0.29,
        dielectric_constant=25.7,
        lattice_constant_a=6.31,
        application_notes="Perovskite-silicon tandem photovoltaics and defect-tolerant optoelectronics.",
    ),
    SemiconductorMaterial(
        id="diamond",
        name="Synthetic Diamond",
        formula="C (sp3)",
        crystal_structure="Diamond Cubic (Fd-3m)",
        gap_nature=GapNature.INDIRECT,
        eg_0k_ev=5.48,
        varshni_alpha_ev_per_k=5.4e-4,
        varshni_beta_k=1400.0,
        m_eff_electron=0.57,
        m_eff_hole=0.80,
        dielectric_constant=5.7,
        lattice_constant_a=3.567,
        application_notes="Ultra-wide-bandgap quantum NV centers, high-thermal-conductivity heat spreaders.",
    ),
)


class SolidStateService:
    """Computes semiconductor band parameters, carrier equilibria, and E(k) dispersion."""

    def __init__(self) -> None:
        self._by_id: Dict[str, SemiconductorMaterial] = {m.id: m for m in SEMICONDUCTOR_LIBRARY}

    def list_materials(self) -> List[SemiconductorMaterial]:
        return list(SEMICONDUCTOR_LIBRARY)

    @staticmethod
    def _effective_dos_cm3(m_eff_rel: float, temp_k: float) -> float:
        m_eff_kg = m_eff_rel * M_E0
        factor_m3 = 2.0 * ((2.0 * math.pi * m_eff_kg * K_B_J * temp_k) / (H_PLANCK ** 2)) ** 1.5
        return factor_m3 * 1.0e-6  # m^-3 -> cm^-3

    @staticmethod
    def _optical_color(eg_ev: float) -> str:
        if eg_ev >= 3.1:
            return "Colorless / UV-Absorbing Wide-Gap Insulator-Semiconductor"
        if eg_ev >= 2.5:
            return "Pale Yellow / Blue-Violet Absorbing"
        if eg_ev >= 2.1:
            return "Orange-Red (Absorbs Blue/Green Photons)"
        if eg_ev >= 1.65:
            return "Deep Red / Dark Brown"
        return "Opaque Metallic-Gray / Black (Absorbs Full Visible Spectrum)"

    def simulate_bands(self, req: BandSimulationRequest) -> BandSimulationResponse:
        mat = self._by_id.get(req.material_id.lower())
        if mat is None:
            raise KeyError(f"Unknown semiconductor material ID '{req.material_id}'.")

        T = req.temperature_k
        eg_t = max(
            0.05,
            mat.eg_0k_ev - (mat.varshni_alpha_ev_per_k * (T ** 2)) / (T + mat.varshni_beta_k),
        )
        cutoff_nm = HC_EV_NM / eg_t

        nc = self._effective_dos_cm3(mat.m_eff_electron, T)
        nv = self._effective_dos_cm3(mat.m_eff_hole, T)
        kT_ev = K_B_EV * T

        # ni = sqrt(Nc * Nv) * exp(-Eg / (2 kB T))
        ni = math.sqrt(nc * nv) * math.exp(-eg_t / (2.0 * kT_ev))
        ei_rel_vbm = 0.5 * eg_t + 0.75 * kT_ev * math.log(mat.m_eff_hole / mat.m_eff_electron)

        net_dopant = 0.0
        if req.doping_type == DopingType.N_TYPE:
            net_dopant = req.dopant_concentration_cm3
        elif req.doping_type == DopingType.P_TYPE:
            net_dopant = -req.dopant_concentration_cm3

        # Exact quadratic charge-neutrality mass-action solution (n * p = ni^2, n - p = Nd - Na)
        if abs(net_dopant) <= 1.0e-12:
            n_conc = ni
            p_conc = ni
        elif net_dopant > 0.0:
            n_conc = 0.5 * (net_dopant + math.sqrt(net_dopant ** 2 + 4.0 * (ni ** 2)))
            p_conc = (ni ** 2) / max(n_conc, 1.0e-30)
        else:
            abs_na = abs(net_dopant)
            p_conc = 0.5 * (abs_na + math.sqrt(abs_na ** 2 + 4.0 * (ni ** 2)))
            n_conc = (ni ** 2) / max(p_conc, 1.0e-30)

        # Fermi level relative to valence band maximum (Ei + kT * ln(n / ni))
        ef_rel_vbm = ei_rel_vbm + kT_ev * math.log(max(n_conc, 1.0e-30) / max(ni, 1.0e-30))
        # Clamp within physically meaningful non-degenerate plotting display
        ef_rel_vbm_clamped = max(-0.2, min(eg_t + 0.2, ef_rel_vbm))

        if ef_rel_vbm >= eg_t or ef_rel_vbm <= 0.0:
            regime = "Degenerate Regime (Fermi Level Enters Band Edge)"
        elif ni >= abs(net_dopant) * 0.2 and abs(net_dopant) > 0:
            regime = "High-Temperature Intrinsic Crossover (ni Comparable to Dopant Density)"
        elif req.doping_type == DopingType.INTRINSIC or abs(net_dopant) == 0:
            regime = "Intrinsic Thermal Equilibrium (n = p = ni)"
        elif req.doping_type == DopingType.N_TYPE:
            regime = "Extrinsic n-Type Exhaustion Regime (Majority Electrons)"
        else:
            regime = "Extrinsic p-Type Exhaustion Regime (Majority Holes)"

        # Tight-binding E(k) dispersion along normalized wavevector [-1, 1] (k * a / pi)
        # Indirect gap minimum placed at k_norm = +/-0.82 for Si/Ge/SiC/TiO2/Diamond; k=0 for Direct
        cb_width = 1.6 / max(0.25, math.sqrt(mat.m_eff_electron))
        vb_width = 1.2 / max(0.25, math.sqrt(mat.m_eff_hole))
        k_c_min = 0.0 if mat.gap_nature == GapNature.DIRECT else 0.80

        dispersion: List[DispersionPoint] = []
        n_pts = 41
        for i in range(n_pts):
            k_norm = -1.0 + (2.0 * i) / (n_pts - 1)
            phase_v = math.pi * k_norm
            e_v = -0.5 * vb_width * (1.0 - math.cos(phase_v))

            dist_k = abs(k_norm) - k_c_min
            e_c = eg_t + 0.5 * cb_width * (1.0 - math.cos(math.pi * dist_k / (1.0 if k_c_min == 0.0 else 0.85)))
            dispersion.append(
                DispersionPoint(
                    k_normalized=round(k_norm, 3),
                    valence_band_ev=round(e_v, 4),
                    conduction_band_ev=round(e_c, 4),
                    fermi_level_ev=round(ef_rel_vbm_clamped, 4),
                )
            )

        return BandSimulationResponse(
            material=mat,
            temperature_k=T,
            bandgap_at_t_ev=round(eg_t, 4),
            optical_cutoff_wavelength_nm=round(cutoff_nm, 1),
            predicted_optical_appearance=self._optical_color(eg_t),
            nc_cm3=nc,
            nv_cm3=nv,
            intrinsic_carrier_ni_cm3=ni,
            electron_concentration_n_cm3=n_conc,
            hole_concentration_p_cm3=p_conc,
            fermi_level_rel_vbm_ev=round(ef_rel_vbm_clamped, 4),
            intrinsic_fermi_rel_vbm_ev=round(ei_rel_vbm, 4),
            conductivity_regime=regime,
            dispersion_curve=dispersion,
            simulation_note=(
                "Theoretical Varshni + non-degenerate Boltzmann mass-action & tight-binding model for chemistry education. "
                "Experimental mobility and incomplete-ionization freeze-out (<100 K) are not parameterized."
            ),
        )
