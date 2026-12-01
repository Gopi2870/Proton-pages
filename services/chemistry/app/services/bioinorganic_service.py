"""
Bioinorganic Chemistry Service: Metalloenzyme Active Sites, Hill Oxygen Cooperativity (Bohr Effect),
and Reversible Enzyme Inhibition Kinetics.
"""
from typing import List, Tuple

from services.chemistry.app.models.bioinorganic import (
    EnzymeKineticsRequest,
    EnzymeKineticsResponse,
    InhibitionMode,
    MetalloenzymeProfile,
    OxygenBindingRequest,
    OxygenBindingResponse,
    OxygenCarrierType,
    SaturationPoint,
    VelocityPoint,
)


METALLOENZYME_LIBRARY: Tuple[MetalloenzymeProfile, ...] = (
    MetalloenzymeProfile(
        id="hemoglobin",
        name="Hemoglobin (Alpha2Beta2 Tetramer)",
        metal_cofactor="Fe (Protoporphyrin IX Heme)",
        oxidation_states="Fe(II) High-Spin (T-state Deoxy) <-> Fe(II)/Fe(III)-O2.- Low-Spin (R-state Oxy)",
        coordination_geometry="5-Coord Square Pyramidal (Deoxy) -> 6-Coord Octahedral (Oxy)",
        key_ligands=["4x Porphyrin Pyrrole N", "Proximal His F8", "Axial O2 (Distal His E7 H-bond)"],
        biological_reaction="Cooperative reversible O2 transport (lungs pO2 ~100 mmHg to tissues pO2 ~20-40 mmHg)",
        spin_and_spectroscopy_note="Spin crossover (S=2 -> S=0) shrinks Fe(II) radius (~2.06 -> 1.98 A), snapping Fe into porphyrin plane.",
    ),
    MetalloenzymeProfile(
        id="myoglobin",
        name="Myoglobin (Muscle O2 Storage Monomer)",
        metal_cofactor="Fe (Protoporphyrin IX Heme)",
        oxidation_states="Fe(II) Throughout Physiological Binding",
        coordination_geometry="Square Pyramidal -> Octahedral",
        key_ligands=["4x Porphyrin N", "Proximal His", "O2"],
        biological_reaction="Hyperbolic intracellular oxygen reserve (P50 ~ 2.8 mmHg)",
        spin_and_spectroscopy_note="No quaternary T/R allosteric shift (Hill n = 1.0); outcompetes hemoglobin at low active-muscle pO2.",
    ),
    MetalloenzymeProfile(
        id="carbonic-anhydrase",
        name="Carbonic Anhydrase II",
        metal_cofactor="Zn(II) (d10 Redox-Inert Lewis Acid)",
        oxidation_states="Zn(II) Strictly Maintained",
        coordination_geometry="Distorted Tetrahedral",
        key_ligands=["3x His Imidazole N", "1x Zn-OH- / H2O"],
        biological_reaction="CO2 + H2O <-> HCO3- + H+ (k_cat ~ 10^6 s^-1)",
        spin_and_spectroscopy_note="Zn2+ lowers aqua pKa from 15.7 to ~6.8, generating a potent bound OH- nucleophile at physiological pH.",
    ),
    MetalloenzymeProfile(
        id="cytochrome-p450",
        name="Cytochrome P450 Monooxygenase",
        metal_cofactor="Fe-Heme b (Cysteinate Thiolate Axial Ligand)",
        oxidation_states="Fe(III) -> Fe(II) -> Compound I [Por+.Fe(IV)=O]",
        coordination_geometry="6-Coord Octahedral / 5-Coord Substrate-Bound",
        key_ligands=["4x Porphyrin N", "Cysteine Thiolate (S-)", "O2 / Oxo"],
        biological_reaction="R-H + O2 + NADPH + H+ -> R-OH + H2O + NADP+ (C-H Hydroxylation)",
        spin_and_spectroscopy_note="Electron-donating thiolate push weakens O-O bond and stabilizes high-valent ferryl Compound I.",
    ),
    MetalloenzymeProfile(
        id="nitrogenase",
        name="Nitrogenase MoFe-Cofactor",
        metal_cofactor="MoFe7S9C Homocitrate Cluster + P-Cluster",
        oxidation_states="Multi-electron Fe/Mo mixed-valence redox shuttle",
        coordination_geometry="Trigonal Prismatic / Octahedral Interstitial Carbide Cluster",
        key_ligands=["Bridging Sulfides (mu-S)", "Interstitial Carbide (C4-)", "Cys/His", "R-Homocitrate"],
        biological_reaction="N2 + 8H+ + 8e- + 16 ATP -> 2 NH3 + H2 + 16 ADP + 16 Pi",
        spin_and_spectroscopy_note="Reductive elimination of bridging hydrides releases H2 to generate super-reduced Fe sites capable of binding N2.",
    ),
    MetalloenzymeProfile(
        id="psii-oec",
        name="Photosystem II Oxygen-Evolving Complex",
        metal_cofactor="Mn4CaO5 Cubane-like Oxo Cluster",
        oxidation_states="Kok S0 -> S4 Cycle (Mn(III)/Mn(IV) -> Mn(IV)/Mn(V)=O)",
        coordination_geometry="Distorted Mn3CaO4 Cubane + Dangling Mn4",
        key_ligands=["5x Bridging Oxo (mu-O)", "Asp/Glu Carboxylates", "His", "2x Substrate H2O"],
        biological_reaction="2 H2O -> O2 + 4 H+ + 4 e- (Solar Water Oxidation)",
        spin_and_spectroscopy_note="Four sequential photo-oxidations accumulate oxidizing equivalents without releasing reactive free-radical ROS.",
    ),
    MetalloenzymeProfile(
        id="cu-zn-sod",
        name="Cu/Zn Superoxide Dismutase (SOD1)",
        metal_cofactor="Binuclear Cu(I/II)-Zn(II) Imidazolate-Bridged Site",
        oxidation_states="Cu(II) <-> Cu(I) catalytic redox; Zn(II) structural",
        coordination_geometry="Distorted Square Planar Cu(II) / Tetrahedral Zn(II)",
        key_ligands=["Bridging His63 Imidazolate", "His Ligands", "Asp Residue"],
        biological_reaction="2 O2.- + 2 H+ -> O2 + H2O2 (Diffusion-Controlled Disproportionation)",
        spin_and_spectroscopy_note="Electrostatic positively charged channel funnels superoxide radical anions directly to redox-active Cu.",
    ),
)


class BioinorganicService:
    """Computes Hill O2 saturation equilibria and Michaelis-Menten inhibition kinetics."""

    def list_metalloenzymes(self) -> List[MetalloenzymeProfile]:
        return list(METALLOENZYME_LIBRARY)

    def simulate_oxygen_binding(self, req: OxygenBindingRequest) -> OxygenBindingResponse:
        if req.carrier == OxygenCarrierType.MYOGLOBIN:
            hill_n = 1.0
            p50 = 2.8
            explanation = (
                "Myoglobin exhibits a non-cooperative hyperbolic binding curve (n = 1.0, P50 ~ 2.8 mmHg) "
                "insensitive to pH (Bohr effect) and 2,3-BPG, allowing it to scavenge O2 released by hemoglobin in muscle."
            )
        else:
            hill_n = 2.8
            # Standard hemoglobin P50 = 26.8 mmHg at pH 7.4, 37 C, [BPG] = 4.5 mM
            # Bohr shift: log10(P50) changes by ~ -0.48 * (pH - 7.4)
            ph_factor = 10.0 ** (-0.48 * (req.blood_ph - 7.4))
            temp_factor = 1.0 + 0.024 * (req.temperature_c - 37.0)
            bpg_factor = 0.65 + 0.078 * req.bpg_mm
            p50 = max(8.0, round(26.8 * ph_factor * temp_factor * bpg_factor, 2))
            if req.blood_ph < 7.35 or req.temperature_c > 38.0:
                explanation = (
                    f"Right-shifted curve (P50 = {p50} mmHg): Lower pH (Bohr effect), higher temperature, "
                    "or elevated 2,3-BPG stabilizes the T-state, enhancing O2 unloading into metabolically active tissues."
                )
            elif req.blood_ph > 7.45:
                explanation = (
                    f"Left-shifted curve (P50 = {p50} mmHg): Alkaline pH stabilizes the high-affinity R-state, "
                    "increasing lung loading while reducing fractional unloading in tissues."
                )
            else:
                explanation = (
                    f"Physiological sigmoidal cooperativity (n = 2.8, P50 = {p50} mmHg) balances high alveolar loading "
                    "with steep unloading across capillary pO2 gradients."
                )

        def y_sat(po2: float) -> float:
            if po2 <= 0.0:
                return 0.0
            pn = po2 ** hill_n
            return pn / (pn + (p50 ** hill_n))

        lung_pct = round(y_sat(100.0) * 100.0, 1)
        resting_pct = round(y_sat(40.0) * 100.0, 1)
        active_pct = round(y_sat(20.0) * 100.0, 1)
        delivery_pct = round(lung_pct - active_pct, 1)

        curve: List[SaturationPoint] = []
        n_pts = 31
        for i in range(n_pts):
            po2 = round((120.0 * i) / (n_pts - 1), 1)
            curve.append(
                SaturationPoint(
                    po2_mmhg=po2,
                    fractional_saturation_y=round(y_sat(po2), 4),
                )
            )

        return OxygenBindingResponse(
            carrier=req.carrier,
            hill_coefficient_n=hill_n,
            p50_mmhg=p50,
            lung_saturation_pct=lung_pct,
            resting_tissue_saturation_pct=resting_pct,
            active_muscle_saturation_pct=active_pct,
            o2_delivery_efficiency_pct=delivery_pct,
            curve=curve,
            bohr_shift_explanation=explanation,
            simulation_note="Idealized Hill allosteric equilibrium model parameterized to mammalian heme physiology.",
        )

    def simulate_enzyme_kinetics(self, req: EnzymeKineticsRequest) -> EnzymeKineticsResponse:
        ratio = req.inhibitor_conc_mm / req.ki_mm if req.inhibition_mode != InhibitionMode.NONE else 0.0
        if req.inhibition_mode == InhibitionMode.COMPETITIVE:
            alpha = 1.0 + ratio
            alpha_prime = 1.0
            signature = "Competitive: Apparent Km increases (x alpha); Vmax remains unchanged (overcome at high [S])."
        elif req.inhibition_mode == InhibitionMode.UNCOMPETITIVE:
            alpha = 1.0
            alpha_prime = 1.0 + ratio
            signature = "Uncompetitive: Binds ES complex only; both Vmax and Km decrease by 1 / alpha' (parallel Lineweaver-Burk)."
        elif req.inhibition_mode == InhibitionMode.NONCOMPETITIVE:
            alpha = 1.0 + ratio
            alpha_prime = 1.0 + ratio
            signature = "Pure Noncompetitive: Apparent Vmax decreases (Vmax / alpha'); Km remains unchanged."
        else:
            alpha = 1.0
            alpha_prime = 1.0
            signature = "Uninhibited Michaelis-Menten hyperbolic kinetics."

        v_app = round(req.vmax_um_min / alpha_prime, 2)
        km_app = round((req.km_mm * alpha) / alpha_prime, 3)

        curve: List[VelocityPoint] = []
        n_pts = 26
        for i in range(n_pts):
            s = round((req.max_substrate_mm * i) / (n_pts - 1), 2)
            v_uninhibited = (req.vmax_um_min * s) / (req.km_mm + s) if (req.km_mm + s) > 0 else 0.0
            denom = (alpha * req.km_mm) + (alpha_prime * s)
            v_inhibited = (req.vmax_um_min * s) / denom if denom > 0 else 0.0
            curve.append(
                VelocityPoint(
                    substrate_mm=s,
                    velocity_um_min=round(v_inhibited, 3),
                    uninhibited_velocity_um_min=round(v_uninhibited, 3),
                )
            )

        return EnzymeKineticsResponse(
            inhibition_mode=req.inhibition_mode,
            apparent_vmax_um_min=v_app,
            apparent_km_mm=km_app,
            alpha_factor=round(alpha, 3),
            alpha_prime_factor=round(alpha_prime, 3),
            kinetic_signature=signature,
            curve=curve,
            simulation_note="Steady-state rapid-equilibrium Michaelis-Menten enzyme kinetics simulation.",
        )
