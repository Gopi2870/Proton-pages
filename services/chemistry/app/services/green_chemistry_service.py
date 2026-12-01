"""
Service Layer for Green Chemistry Metrics:
- Trost Atom Economy (%) & Curzons Reaction Mass Efficiency (RME)
- Sheldon E-Factor (with and without solvent recovery) & Process Mass Intensity (PMI = E + 1)
- CHEM21 Safety / Health / Environment Solvent Substitution Recommendations
"""
from typing import Dict, List, Optional

from services.chemistry.app.data.green_chemistry_data import (
    GREEN_PROCESS_BENCHMARKS,
    GREEN_SOLVENT_PROFILES,
)
from services.chemistry.app.models.green_chemistry import (
    GreenMetricsRequest,
    GreenMetricsResponse,
    GreenProcessBenchmark,
    GreenSolventProfile,
)


class GreenChemistryService:
    """Computes green process mass metrics and audits solvent hazards."""

    def __init__(self) -> None:
        self._solvents = [GreenSolventProfile(**s) for s in GREEN_SOLVENT_PROFILES]
        self._solvent_map: Dict[str, GreenSolventProfile] = {s.id: s for s in self._solvents}
        self._benchmarks = [GreenProcessBenchmark(**b) for b in GREEN_PROCESS_BENCHMARKS]

    def list_solvents(self, tier: Optional[str] = None) -> List[GreenSolventProfile]:
        if not tier:
            return list(self._solvents)
        q = tier.strip().lower()
        return [s for s in self._solvents if s.tier.lower() == q]

    def list_benchmarks(self) -> List[GreenProcessBenchmark]:
        return list(self._benchmarks)

    def evaluate_process(self, req: GreenMetricsRequest) -> GreenMetricsResponse:
        solvent = self._solvent_map.get(req.solvent_id)
        if solvent is None:
            raise KeyError(f"Unknown solvent ID '{req.solvent_id}'.")

        atom_economy = min(100.0, (req.product_mw / req.stoich_reactants_mw_sum) * 100.0)
        rme = min(100.0, (req.product_mass_kg / req.reactants_mass_kg) * 100.0)

        reactant_waste = max(0.0, req.reactants_mass_kg - req.product_mass_kg)
        unrec_solvent = req.solvent_mass_kg * (1.0 - req.solvent_recovery_fraction)

        total_waste_net = reactant_waste + unrec_solvent + req.aqueous_waste_kg
        total_waste_raw = reactant_waste + req.solvent_mass_kg + req.aqueous_waste_kg

        e_net = total_waste_net / req.product_mass_kg
        e_raw = total_waste_raw / req.product_mass_kg
        pmi = (req.reactants_mass_kg + unrec_solvent + req.aqueous_waste_kg) / req.product_mass_kg

        if e_net < 5.0:
            sector = "Bulk Chemicals Benchmark (E < 5)"
        elif e_net < 25.0:
            sector = "Fine Chemicals / Green API Benchmark (5 <= E < 25)"
        elif e_net < 100.0:
            sector = "Typical Pharmaceutical Synthesis (25 <= E < 100)"
        else:
            sector = "Discovery / Chromatographic Scale (E >= 100)"

        recs: List[str] = []
        if solvent.tier in ("Hazardous", "Highly Hazardous"):
            recs.append(
                f"Replace {solvent.tier} solvent {solvent.name}: consider {solvent.greener_replacement}."
            )
        if req.solvent_recovery_fraction < 0.70 and req.solvent_mass_kg > req.product_mass_kg * 3:
            recs.append("Distillation solvent recovery >= 80% would sharply reduce net E-Factor and PMI.")
        if atom_economy < 65.0:
            recs.append("Low stoichiometric Atom Economy (< 65%): replace stoichiometric leaving groups with catalytic steps.")
        if not recs:
            recs.append("Process operates within preferred green chemistry solvent and mass-efficiency targets.")

        score = 100.0 - min(50.0, e_net * 0.7) - (solvent.health_score + solvent.env_score) * 2.0
        if score >= 75.0 and solvent.tier == "Recommended":
            rating = "Excellent (Green Tier A)"
        elif score >= 50.0 and solvent.tier != "Highly Hazardous":
            rating = "Moderate (Tier B)"
        else:
            rating = "High Waste / Hazard Priority (Tier C)"

        return GreenMetricsResponse(
            solvent=solvent,
            atom_economy_pct=round(atom_economy, 2),
            reaction_mass_efficiency_pct=round(rme, 2),
            e_factor_net=round(e_net, 2),
            e_factor_no_recovery=round(e_raw, 2),
            process_mass_intensity_pmi=round(pmi, 2),
            unrecovered_solvent_kg=round(unrec_solvent, 2),
            industry_sector_benchmark=sector,
            sustainability_rating=rating,
            recommendations=recs,
        )
