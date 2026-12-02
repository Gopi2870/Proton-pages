"""
Service Layer for Polyprotic Acid-Base Fractional Speciation (alpha_j),
Isoelectric Point (pI), and Van Slyke Buffer Capacity beta(pH).
"""
import math
from typing import Dict, List

from services.chemistry.app.data.polyprotic_speciation_data import POLYPROTIC_SYSTEMS
from services.chemistry.app.models.polyprotic_speciation import (
    PolyproticAnalysisRequest,
    PolyproticAnalysisResponse,
    PolyproticSystemSpec,
    SpeciationCurvePoint,
)


class PolyproticSpeciationService:
    """Computes exact polyprotic alpha fractions and Van Slyke buffer capacities."""

    def __init__(self) -> None:
        self._systems = [PolyproticSystemSpec(**s) for s in POLYPROTIC_SYSTEMS]
        self._by_id: Dict[str, PolyproticSystemSpec] = {s.id: s for s in self._systems}

    def list_systems(self) -> List[PolyproticSystemSpec]:
        return list(self._systems)

    @staticmethod
    def alpha_fractions(pka_values: List[float], ph: float) -> List[float]:
        """Compute normalized species fractions alpha_0 .. alpha_n at exact pH."""
        h = 10.0 ** (-ph)
        n = len(pka_values)
        ka_vals = [10.0 ** (-pka) for pka in pka_values]
        k_prods = [1.0]
        running = 1.0
        for ka in ka_vals:
            running *= ka
            k_prods.append(running)
        terms = [(h ** (n - j)) * k_prods[j] for j in range(n + 1)]
        denom = sum(terms)
        return [t / max(1e-300, denom) for t in terms]

    @classmethod
    def buffer_capacity_van_slyke(
        cls, pka_values: List[float], total_conc_m: float, ph: float
    ) -> float:
        """
        Van Slyke buffer capacity beta = 2.303 * ([H+] + [OH-] - C_T * d(n_bar)/d(pH))
        where n_bar(pH) = sum_{j=0..n} (n - j) * alpha_j(pH).
        """
        h = 10.0 ** (-ph)
        oh = 10.0 ** (ph - 14.0)

        def n_bar(p: float) -> float:
            fracs = cls.alpha_fractions(pka_values, p)
            n = len(pka_values)
            return sum((n - j) * fracs[j] for j in range(n + 1))

        dp = 1e-4
        dn_dph = (n_bar(ph + dp) - n_bar(ph - dp)) / (2.0 * dp)
        beta = math.log(10.0) * (h + oh) - total_conc_m * dn_dph
        return max(0.0, beta)

    def analyze(self, req: PolyproticAnalysisRequest) -> PolyproticAnalysisResponse:
        sys = self._by_id.get(req.system_id)
        if sys is None:
            raise KeyError(f"Unknown polyprotic system '{req.system_id}'.")

        fracs_at = self.alpha_fractions(sys.pka_values, req.target_ph)
        fractions_map = {
            lbl: round(val, 4) for lbl, val in zip(sys.species_labels, fracs_at)
        }
        dom_idx = max(range(len(fracs_at)), key=lambda idx: fracs_at[idx])
        dominant_species = sys.species_labels[dom_idx]
        beta_at = self.buffer_capacity_van_slyke(sys.pka_values, req.total_conc_m, req.target_ph)

        pi_val = None
        if sys.is_amino_acid and sys.neutral_species_index is not None:
            idx = sys.neutral_species_index
            # Neutral zwitterion spans pKa[idx - 1] and pKa[idx]
            pi_val = round(0.5 * (sys.pka_values[idx - 1] + sys.pka_values[idx]), 2)

        curve: List[SpeciationCurvePoint] = []
        max_beta = 0.0
        for step in range(29):
            p = round(step * 0.5, 2)
            fr = [round(x, 4) for x in self.alpha_fractions(sys.pka_values, p)]
            b_val = round(self.buffer_capacity_van_slyke(sys.pka_values, req.total_conc_m, p), 4)
            max_beta = max(max_beta, b_val)
            curve.append(SpeciationCurvePoint(ph=p, fractions=fr, buffer_capacity_beta=b_val))

        return PolyproticAnalysisResponse(
            system=sys,
            total_conc_m=req.total_conc_m,
            target_ph=req.target_ph,
            fractions_at_ph=fractions_map,
            dominant_species=dominant_species,
            buffer_capacity_at_ph=round(beta_at, 4),
            max_buffer_capacity=round(max_beta, 4),
            isoelectric_point_pi=pi_val,
            curve=curve,
        )
