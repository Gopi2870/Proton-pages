"""
Service Layer for Electrolyte Thermodynamics:
- Malmberg-Maryott water dielectric constant epsilon_r(T)
- Temperature-dependent Debye-Huckel A(T) and B(T)
- Limiting Debye-Huckel, Extended Kielland Debye-Huckel, and Davies activity models
- Kohlrausch & Ostwald Dilution Law molar conductivity profiles
"""
import math
from typing import Dict, List

from services.chemistry.app.data.electrolyte_data import AQUEOUS_IONS, ELECTROLYTE_SALTS
from services.chemistry.app.models.electrolyte import (
    AqueousIonSpec,
    ElectrolyteAnalysisRequest,
    ElectrolyteAnalysisResponse,
    ElectrolyteSaltSpec,
    IonActivityResult,
)


class ElectrolyteService:
    """Models non-ideal electrolyte ion activities and molar conductivities."""

    def __init__(self) -> None:
        self._ions = [AqueousIonSpec(**i) for i in AQUEOUS_IONS]
        self._ion_map: Dict[str, AqueousIonSpec] = {i.id: i for i in self._ions}
        self._salts = [ElectrolyteSaltSpec(**s) for s in ELECTROLYTE_SALTS]
        self._salt_map: Dict[str, ElectrolyteSaltSpec] = {s.id: s for s in self._salts}

    def list_ions(self) -> List[AqueousIonSpec]:
        return list(self._ions)

    def list_salts(self) -> List[ElectrolyteSaltSpec]:
        return list(self._salts)

    @staticmethod
    def water_dielectric_constant(temp_k: float) -> float:
        """Malmberg & Maryott (1956) empirical fit for water static dielectric constant."""
        t_c = temp_k - 273.15
        eps = 87.740 - 0.40008 * t_c + 9.398e-4 * (t_c ** 2) - 1.410e-6 * (t_c ** 3)
        return round(eps, 3)

    @staticmethod
    def debye_huckel_constants(temp_k: float, eps: float) -> tuple[float, float]:
        """Compute aqueous Debye-Huckel A ((mol/L)^-0.5) and B (A^-1 (mol/L)^-0.5)."""
        a_const = 1.8248e6 / ((eps * temp_k) ** 1.5)
        b_const = 50.29 / ((eps * temp_k) ** 0.5)
        return round(a_const, 4), round(b_const, 4)

    @staticmethod
    def _single_ion_gamma(
        z: int, a_angstrom: float, ionic_strength: float, dh_a: float, dh_b: float, model: str
    ) -> float:
        sqrt_i = math.sqrt(max(0.0, ionic_strength))
        if model == "limiting_dh":
            log10_gamma = -dh_a * (z ** 2) * sqrt_i
        elif model == "davies":
            log10_gamma = -dh_a * (z ** 2) * (sqrt_i / (1.0 + sqrt_i) - 0.30 * ionic_strength)
        else:
            log10_gamma = -(dh_a * (z ** 2) * sqrt_i) / (1.0 + dh_b * a_angstrom * sqrt_i)
        return round(10.0 ** log10_gamma, 4)

    @staticmethod
    def _dissociation_fraction(salt: ElectrolyteSaltSpec, c: float) -> float:
        if salt.is_strong or not salt.ka_weak or c <= 0:
            return 1.0
        # Exact quadratic solution for HA <=> H+ + A-: alpha^2 * c / (1 - alpha) = Ka
        ka = salt.ka_weak
        alpha = (-ka + math.sqrt(ka * ka + 4.0 * ka * c)) / (2.0 * c)
        return min(1.0, max(0.0, alpha))

    def analyze_solution(self, req: ElectrolyteAnalysisRequest) -> ElectrolyteAnalysisResponse:
        eps = self.water_dielectric_constant(req.temperature_k)
        dh_a, dh_b = self.debye_huckel_constants(req.temperature_k, eps)

        ion_concentrations: Dict[str, float] = {}
        primary_salt = self._salt_map.get(req.salts[0].salt_id)
        if primary_salt is None:
            raise KeyError(f"Unknown electrolyte ID '{req.salts[0].salt_id}'.")

        kappa_s_cm = 0.0
        for entry in req.salts:
            salt = self._salt_map.get(entry.salt_id)
            if salt is None:
                raise KeyError(f"Unknown electrolyte ID '{entry.salt_id}'.")
            alpha = self._dissociation_fraction(salt, entry.molarity_m)
            c_eff = entry.molarity_m * alpha

            cat = self._ion_map[salt.cation_id]
            ani = self._ion_map[salt.anion_id]
            ion_concentrations[cat.id] = ion_concentrations.get(cat.id, 0.0) + salt.nu_cation * c_eff
            ion_concentrations[ani.id] = ion_concentrations.get(ani.id, 0.0) + salt.nu_anion * c_eff

            lambda_m0 = salt.nu_cation * cat.lambda0_s_cm2_mol + salt.nu_anion * ani.lambda0_s_cm2_mol
            if salt.is_strong:
                lambda_m = max(10.0, lambda_m0 - salt.kohlrausch_slope * math.sqrt(entry.molarity_m))
            else:
                lambda_m = lambda_m0 * alpha
            # kappa (S/cm) = (Lambda_m * c [mol/L]) / 1000
            kappa_s_cm += (lambda_m * entry.molarity_m) / 1000.0

        ionic_strength = 0.5 * sum(
            conc * (self._ion_map[iid].charge_z ** 2) for iid, conc in ion_concentrations.items()
        )
        ionic_strength = round(ionic_strength, 5)

        ion_results: List[IonActivityResult] = []
        gamma_by_id: Dict[str, float] = {}
        for iid, conc in ion_concentrations.items():
            ion = self._ion_map[iid]
            gamma = self._single_ion_gamma(
                ion.charge_z, ion.kielland_a_angstrom, ionic_strength, dh_a, dh_b, req.model
            )
            gamma_by_id[iid] = gamma
            ion_results.append(
                IonActivityResult(
                    ion_id=ion.id,
                    symbol=ion.symbol,
                    charge_z=ion.charge_z,
                    concentration_m=round(conc, 5),
                    gamma=gamma,
                    activity_m=round(gamma * conc, 5),
                )
            )

        nu_total = primary_salt.nu_cation + primary_salt.nu_anion
        g_cat = gamma_by_id[primary_salt.cation_id]
        g_ani = gamma_by_id[primary_salt.anion_id]
        gamma_pm = round(
            ((g_cat ** primary_salt.nu_cation) * (g_ani ** primary_salt.nu_anion)) ** (1.0 / nu_total),
            4,
        )

        # Generate Kohlrausch / Ostwald conductivity curve across sqrt(c) up to 0.25 M
        p_cat = self._ion_map[primary_salt.cation_id]
        p_ani = self._ion_map[primary_salt.anion_id]
        l0 = primary_salt.nu_cation * p_cat.lambda0_s_cm2_mol + primary_salt.nu_anion * p_ani.lambda0_s_cm2_mol
        curve: List[dict] = []
        for idx in range(1, 13):
            c_pt = round(0.002 * (idx ** 1.7), 4)
            if primary_salt.is_strong:
                lm = max(10.0, l0 - primary_salt.kohlrausch_slope * math.sqrt(c_pt))
            else:
                lm = l0 * self._dissociation_fraction(primary_salt, c_pt)
            curve.append(
                {
                    "c_mol_l": c_pt,
                    "sqrt_c": round(math.sqrt(c_pt), 4),
                    "lambda_m": round(lm, 2),
                }
            )

        return ElectrolyteAnalysisResponse(
            temperature_k=req.temperature_k,
            dielectric_constant_water=eps,
            debye_huckel_a=dh_a,
            debye_huckel_b=dh_b,
            ionic_strength_m=ionic_strength,
            model_used=req.model,
            ions=ion_results,
            mean_ionic_gamma_primary=gamma_pm,
            specific_conductivity_ms_cm=round(kappa_s_cm * 1000.0, 3),
            molar_conductivity_curve=curve,
        )
