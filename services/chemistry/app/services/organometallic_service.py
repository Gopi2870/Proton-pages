"""
Organometallic Electron Counting (18-Electron Rule), Tolman Cone Angles, and Catalytic Cycle Engine.
"""
import math
from typing import Dict, List, Optional, Tuple

from services.chemistry.app.models.organometallic import (
    ArylSubstrateClass,
    CatalyticCycleRequest,
    CatalyticCycleResponse,
    CatalyticCycleStep,
    CatalyticReactionType,
    ElectronCountRequest,
    ElectronCountResponse,
    LigandSpec,
)

# Physical constants for Eyring-Polanyi TOF estimation
K_B = 1.380649e-23
H_PLANCK = 6.62607015e-34
R_GAS = 8.314462618


METAL_GROUPS: Dict[str, Tuple[str, int]] = {
    "Cr": ("Chromium", 6),
    "Mo": ("Molybdenum", 6),
    "W": ("Tungsten", 6),
    "Mn": ("Manganese", 7),
    "Fe": ("Iron", 8),
    "Ru": ("Ruthenium", 8),
    "Os": ("Osmium", 8),
    "Co": ("Cobalt", 9),
    "Rh": ("Rhodium", 9),
    "Ir": ("Iridium", 9),
    "Ni": ("Nickel", 10),
    "Pd": ("Palladium", 10),
    "Pt": ("Platinum", 10),
    "Cu": ("Copper", 11),
}


LIGAND_LIBRARY: Tuple[LigandSpec, ...] = (
    LigandSpec(id="pph3", name="Triphenylphosphine", formula="PPh3", ligand_class="L-type Phosphine", denticity=1, neutral_electrons=2, ionic_electrons=2, ionic_charge=0, tolman_cone_angle_deg=145.0, pi_acceptor_strength="Moderate"),
    LigandSpec(id="pme3", name="Trimethylphosphine", formula="PMe3", ligand_class="L-type Phosphine", denticity=1, neutral_electrons=2, ionic_electrons=2, ionic_charge=0, tolman_cone_angle_deg=118.0, pi_acceptor_strength="Weak"),
    LigandSpec(id="pcy3", name="Tricyclohexylphosphine", formula="PCy3", ligand_class="Bulky Electron-Rich Phosphine", denticity=1, neutral_electrons=2, ionic_electrons=2, ionic_charge=0, tolman_cone_angle_deg=170.0, pi_acceptor_strength="Weak"),
    LigandSpec(id="ptbu3", name="Tri-tert-butylphosphine", formula="P(t-Bu)3", ligand_class="Ultra-Bulky Phosphine", denticity=1, neutral_electrons=2, ionic_electrons=2, ionic_charge=0, tolman_cone_angle_deg=182.0, pi_acceptor_strength="Weak"),
    LigandSpec(id="dppe", name="1,2-Bis(diphenylphosphino)ethane", formula="dppe", ligand_class="Bidentate L2 Diphosphine", denticity=2, neutral_electrons=4, ionic_electrons=4, ionic_charge=0, tolman_cone_angle_deg=125.0, pi_acceptor_strength="Moderate"),
    LigandSpec(id="imes", name="IMes (N-Heterocyclic Carbene)", formula="IMes", ligand_class="L-type Sigma-Donor NHC", denticity=1, neutral_electrons=2, ionic_electrons=2, ionic_charge=0, tolman_cone_angle_deg=185.0, pi_acceptor_strength="Minimal"),
    LigandSpec(id="co", name="Carbon Monoxide", formula="CO", ligand_class="Strong Pi-Acceptor L-type", denticity=1, neutral_electrons=2, ionic_electrons=2, ionic_charge=0, tolman_cone_angle_deg=95.0, pi_acceptor_strength="Very Strong"),
    LigandSpec(id="c2h4", name="Ethylene (eta2)", formula="C2H4", ligand_class="L-type Pi-Alkene", denticity=1, neutral_electrons=2, ionic_electrons=2, ionic_charge=0, tolman_cone_angle_deg=105.0, pi_acceptor_strength="Strong"),
    LigandSpec(id="cod", name="1,5-Cyclooctadiene", formula="COD", ligand_class="L2 Bidentate Diene", denticity=2, neutral_electrons=4, ionic_electrons=4, ionic_charge=0, tolman_cone_angle_deg=140.0, pi_acceptor_strength="Moderate"),
    LigandSpec(id="cl", name="Chloride", formula="Cl-", ligand_class="X-type Halide", denticity=1, neutral_electrons=1, ionic_electrons=2, ionic_charge=-1, tolman_cone_angle_deg=102.0, pi_acceptor_strength="Pi-Donor"),
    LigandSpec(id="br", name="Bromide", formula="Br-", ligand_class="X-type Halide", denticity=1, neutral_electrons=1, ionic_electrons=2, ionic_charge=-1, tolman_cone_angle_deg=105.0, pi_acceptor_strength="Pi-Donor"),
    LigandSpec(id="i", name="Iodide", formula="I-", ligand_class="X-type Halide", denticity=1, neutral_electrons=1, ionic_electrons=2, ionic_charge=-1, tolman_cone_angle_deg=107.0, pi_acceptor_strength="Pi-Donor"),
    LigandSpec(id="h", name="Hydride", formula="H-", ligand_class="X-type Hydride", denticity=1, neutral_electrons=1, ionic_electrons=2, ionic_charge=-1, tolman_cone_angle_deg=80.0, pi_acceptor_strength="Pure Sigma-Donor"),
    LigandSpec(id="me", name="Methyl", formula="CH3-", ligand_class="X-type Alkyl", denticity=1, neutral_electrons=1, ionic_electrons=2, ionic_charge=-1, tolman_cone_angle_deg=92.0, pi_acceptor_strength="Pure Sigma-Donor"),
    LigandSpec(id="ph", name="Phenyl", formula="Ph-", ligand_class="X-type Aryl", denticity=1, neutral_electrons=1, ionic_electrons=2, ionic_charge=-1, tolman_cone_angle_deg=120.0, pi_acceptor_strength="Weak"),
    LigandSpec(id="cp", name="Cyclopentadienyl (eta5)", formula="Cp-", ligand_class="L2X Facial Ligand", denticity=3, neutral_electrons=5, ionic_electrons=6, ionic_charge=-1, tolman_cone_angle_deg=136.0, pi_acceptor_strength="Moderate"),
)


class OrganometallicService:
    """Computes organometallic valence electron counts and cross-coupling cycle kinetics."""

    def __init__(self) -> None:
        self._ligands: Dict[str, LigandSpec] = {l.id: l for l in LIGAND_LIBRARY}

    def list_ligands(self) -> List[LigandSpec]:
        return list(LIGAND_LIBRARY)

    @staticmethod
    def _normalize_metal(symbol: str) -> Tuple[str, int]:
        clean = symbol.strip().capitalize()
        if clean not in METAL_GROUPS:
            raise KeyError(f"Unsupported transition metal '{symbol}'. Supported: {', '.join(sorted(METAL_GROUPS))}.")
        return clean, METAL_GROUPS[clean][1]

    @staticmethod
    def _predict_geometry(cn: int, tve: int, d_electrons: int) -> str:
        if cn == 2:
            return "Linear (180 deg)"
        if cn == 3:
            return "Trigonal Planar (120 deg)"
        if cn == 4:
            if d_electrons == 8 and tve == 16:
                return "Square Planar (d8, 16-electron ML4)"
            return "Tetrahedral (d10, 18-electron ML4 or Td)"
        if cn == 5:
            return "Trigonal Bipyramidal / Square Pyramidal"
        if cn == 6:
            return "Octahedral (Oh)"
        if cn >= 7:
            return f"{cn}-Coordinate High-Coordination Polyhedron"
        return "Unsaturated Low-Coordinate Species"

    def evaluate_complex(self, req: ElectronCountRequest) -> ElectronCountResponse:
        metal_sym, group_num = self._normalize_metal(req.metal_symbol)
        chosen: List[LigandSpec] = []
        for lid in req.ligand_ids:
            spec = self._ligands.get(lid.lower())
            if spec is None:
                raise KeyError(f"Unknown ligand ID '{lid}'.")
            chosen.append(spec)

        sum_ionic_charge = sum(l.ionic_charge for l in chosen)
        formal_ox = req.net_complex_charge - sum_ionic_charge
        d_count = group_num - formal_ox

        neutral_total = (group_num - req.net_complex_charge) + sum(l.neutral_electrons for l in chosen)
        ionic_total = d_count + sum(l.ionic_electrons for l in chosen)

        cn = sum(l.denticity for l in chosen)
        delta_18 = ionic_total - 18
        follows_18 = ionic_total == 18

        if ionic_total == 18:
            stability = "Coordinatively Saturated 18e Complex (Closed-Shell Stable)"
        elif ionic_total == 16 and d_count == 8:
            stability = "Catalytically Competent 16e d8 Square-Planar Complex (Active in OA/RE)"
        elif ionic_total < 16:
            stability = f"Coordinatively Unsaturated ({ionic_total}e): Highly Reactive Transient"
        elif ionic_total == 17 or ionic_total == 19:
            stability = f"Open-Shell {ionic_total}e Metalloradical"
        else:
            stability = f"{ionic_total}e Complex (Electron Count Deviation: {delta_18:+d}e)"

        avg_cone = round(sum(l.tolman_cone_angle_deg for l in chosen) / len(chosen), 1)
        crowding = (
            "Severe Steric Crowding (Promotes Reductive Elimination & Monoligation)"
            if avg_cone >= 165.0
            else "Balanced Steric Profile"
            if avg_cone >= 125.0
            else "Low Steric Hindrance (Favors High Coordination)"
        )

        # Build concise display formula
        counts: Dict[str, int] = {}
        for l in chosen:
            counts[l.formula] = counts.get(l.formula, 0) + 1
        lig_str = "".join(f"({k}){v}" if v > 1 else f"({k})" for k, v in counts.items())
        charge_str = (
            f"{abs(req.net_complex_charge)}+"
            if req.net_complex_charge > 0
            else f"{abs(req.net_complex_charge)}-"
            if req.net_complex_charge < 0
            else ""
        )
        formula = f"[{metal_sym}{lig_str}]{charge_str}"

        return ElectronCountResponse(
            formula_display=formula,
            metal_symbol=metal_sym,
            metal_group=group_num,
            formal_oxidation_state=formal_ox,
            d_electron_count=d_count,
            coordination_number=cn,
            neutral_method_total=neutral_total,
            ionic_method_total=ionic_total,
            total_valence_electrons=ionic_total,
            follows_18_electron_rule=follows_18,
            electron_delta_from_18=delta_18,
            stability_classification=stability,
            predicted_geometry=self._predict_geometry(cn, ionic_total, d_count),
            average_cone_angle_deg=avg_cone,
            steric_crowding_level=crowding,
            selected_ligands=chosen,
        )

    def simulate_catalytic_cycle(self, req: CatalyticCycleRequest) -> CatalyticCycleResponse:
        ligand = self._ligands.get(req.ligand_id.lower())
        if ligand is None:
            raise KeyError(f"Unknown ligand ID '{req.ligand_id}'.")

        temp_k = req.temperature_c + 273.15
        # Oxidative addition barrier modulation by C-X bond dissociation & steric/electronic promotion
        substrate_oa_kj = {
            ArylSubstrateClass.ARYL_IODIDE: 68.0,
            ArylSubstrateClass.ARYL_BROMIDE: 86.0,
            ArylSubstrateClass.ARYL_CHLORIDE: 108.0,
            ArylSubstrateClass.UNACTIVATED_ALKENE: 74.0,
        }[req.substrate_class]

        # Electron-rich bulky ligands (PCy3, P(t-Bu)3, IMes) accelerate OA on C-Cl and speed reductive elimination
        is_electron_rich_bulky = ligand.tolman_cone_angle_deg >= 165.0
        oa_modifier = -10.5 if is_electron_rich_bulky else 0.0
        re_modifier = -7.0 if is_electron_rich_bulky else 0.0

        oa_barrier = max(55.0, round(substrate_oa_kj + oa_modifier, 1))
        transmetallation_or_ins = 78.0 if req.reaction_type != CatalyticReactionType.HECK else 82.0
        re_barrier = max(52.0, round(74.0 + re_modifier, 1))

        if req.reaction_type == CatalyticReactionType.SUZUKI_MIYAURA:
            rxn_name = "Pd-Catalyzed Suzuki-Miyaura Cross-Coupling"
            active_cat = f"[Pd0({ligand.formula})2]"
            steps = [
                CatalyticCycleStep(
                    step_number=1,
                    elementary_step="Oxidative Addition (Ar-X + Pd0)",
                    intermediate_formula=f"[Ar-Pd(II)(X)({ligand.formula})2]",
                    metal_oxidation_state="Pd(0) -> Pd(II)",
                    valence_electron_count=16,
                    activation_barrier_kj_mol=oa_barrier,
                    is_rate_determining=oa_barrier >= max(transmetallation_or_ins, re_barrier),
                    mechanistic_note="C-X bond cleaves in concerted 3-center TS; Ar-I reacts fastest, Ar-Cl needs electron-rich ligands.",
                ),
                CatalyticCycleStep(
                    step_number=2,
                    elementary_step="Base Activation & Transmetallation (R'-B(OH)3- -> Pd(II))",
                    intermediate_formula=f"[Ar-Pd(II)(R')({ligand.formula})2]",
                    metal_oxidation_state="Pd(II)",
                    valence_electron_count=16,
                    activation_barrier_kj_mol=transmetallation_or_ins,
                    is_rate_determining=transmetallation_or_ins > oa_barrier and transmetallation_or_ins >= re_barrier,
                    mechanistic_note="Hydroxide/alkoxide coordinates boron (forming boronate) to activate nucleophilic aryl/vinyl group transfer.",
                ),
                CatalyticCycleStep(
                    step_number=3,
                    elementary_step="Cis-Reductive Elimination (C-C Bond Formation)",
                    intermediate_formula=f"[Pd0({ligand.formula})2] + Ar-R'",
                    metal_oxidation_state="Pd(II) -> Pd(0)",
                    valence_electron_count=14,
                    activation_barrier_kj_mol=re_barrier,
                    is_rate_determining=False,
                    mechanistic_note="Bulky ligands sterically compress cis Ar and R' groups, accelerating reductive elimination.",
                ),
            ]
        elif req.reaction_type == CatalyticReactionType.WILKINSON_HYDROGENATION:
            rxn_name = "Wilkinson Rh(I) Alkene Hydrogenation Cycle"
            active_cat = f"[RhCl({ligand.formula})2]"
            oa_barrier = 72.0
            transmetallation_or_ins = 76.0
            re_barrier = 68.0
            steps = [
                CatalyticCycleStep(
                    step_number=1,
                    elementary_step="H2 Oxidative Addition to 14e Rh(I)",
                    intermediate_formula=f"[Rh(III)H2Cl({ligand.formula})2]",
                    metal_oxidation_state="Rh(I) -> Rh(III)",
                    valence_electron_count=16,
                    activation_barrier_kj_mol=oa_barrier,
                    is_rate_determining=False,
                    mechanistic_note="Homolytic cleavage of H-H gives cis-dihydridorhodium(III) intermediate.",
                ),
                CatalyticCycleStep(
                    step_number=2,
                    elementary_step="Alkene Coordination & 1,2-Migratory Insertion",
                    intermediate_formula=f"[Rh(III)(H)(alkyl)Cl({ligand.formula})2]",
                    metal_oxidation_state="Rh(III)",
                    valence_electron_count=16,
                    activation_barrier_kj_mol=transmetallation_or_ins,
                    is_rate_determining=True,
                    mechanistic_note="Syn-insertion places H and Rh across the less-substituted double-bond face.",
                ),
                CatalyticCycleStep(
                    step_number=3,
                    elementary_step="Reductive Elimination of Alkane",
                    intermediate_formula=f"[Rh(I)Cl({ligand.formula})2] + Alkane",
                    metal_oxidation_state="Rh(III) -> Rh(I)",
                    valence_electron_count=14,
                    activation_barrier_kj_mol=re_barrier,
                    is_rate_determining=False,
                    mechanistic_note="Irreversible C-H bond formation releases syn-hydrogenated alkane and regenerates catalyst.",
                ),
            ]
        else:
            rxn_name = f"Transition-Metal Catalytic Cycle ({req.reaction_type.value.replace('_', ' ').title()})"
            active_cat = f"[M0({ligand.formula})2]"
            steps = [
                CatalyticCycleStep(
                    step_number=1,
                    elementary_step="Substrate Oxidative Addition",
                    intermediate_formula=f"[R-M(II)(X)({ligand.formula})2]",
                    metal_oxidation_state="M(0) -> M(II)",
                    valence_electron_count=16,
                    activation_barrier_kj_mol=oa_barrier,
                    is_rate_determining=oa_barrier >= max(transmetallation_or_ins, re_barrier),
                    mechanistic_note="Electron-rich sigma-donor ligands lower the oxidative addition transition state.",
                ),
                CatalyticCycleStep(
                    step_number=2,
                    elementary_step="Nucleophilic Activation / Migratory Insertion",
                    intermediate_formula=f"[R-M(II)(Nu/Alkene)({ligand.formula})2]",
                    metal_oxidation_state="M(II)",
                    valence_electron_count=16,
                    activation_barrier_kj_mol=transmetallation_or_ins,
                    is_rate_determining=transmetallation_or_ins > oa_barrier and transmetallation_or_ins >= re_barrier,
                    mechanistic_note="Coupling partner coordinates or inserts into the M-C sigma bond.",
                ),
                CatalyticCycleStep(
                    step_number=3,
                    elementary_step="Reductive Elimination / Beta-Hydride Elimination",
                    intermediate_formula=f"[M0({ligand.formula})2] + Product",
                    metal_oxidation_state="M(II) -> M(0)",
                    valence_electron_count=14,
                    activation_barrier_kj_mol=re_barrier,
                    is_rate_determining=False,
                    mechanistic_note="Product releases cleanly while regenerating the active 14e catalytic resting state.",
                ),
            ]

        rds = max(steps, key=lambda s: s.activation_barrier_kj_mol)
        eff_barrier_j = rds.activation_barrier_kj_mol * 1000.0
        # Eyring-Polanyi rate constant k (s^-1) -> TOF (h^-1)
        eyring_k_sec = (K_B * temp_k / H_PLANCK) * math.exp(-eff_barrier_j / (R_GAS * temp_k))
        tof_hr = min(50000.0, round(eyring_k_sec * 3600.0, 2))

        max_ton = 100.0 / req.catalyst_loading_mol_pct
        cat_fraction = req.catalyst_loading_mol_pct / 100.0
        k_eff = min(15.0, tof_hr * cat_fraction)

        profile: List[Dict[str, float]] = []
        steps_count = 12
        for i in range(steps_count + 1):
            t = round((req.reaction_time_hours * i) / steps_count, 2)
            conv = round(100.0 * (1.0 - math.exp(-k_eff * t)), 1)
            profile.append({"time_h": t, "conversion_pct": conv})

        final_conversion = profile[-1]["conversion_pct"]
        actual_ton = round(max_ton * (final_conversion / 100.0), 1)

        return CatalyticCycleResponse(
            reaction_name=rxn_name,
            active_catalyst_species=active_cat,
            substrate_class=req.substrate_class,
            rate_determining_step=rds.elementary_step,
            effective_barrier_kj_mol=rds.activation_barrier_kj_mol,
            turnover_frequency_per_hour=tof_hr,
            turnover_number_ton=actual_ton,
            predicted_conversion_percent=final_conversion,
            steps=steps,
            kinetic_time_profile=profile,
            simulation_note=(
                "Theoretical Eyring-Polanyi kinetic simulation calibrated to educational cross-coupling trends. "
                "Do not treat simulated conversions as experimentally verified yields."
            ),
        )
