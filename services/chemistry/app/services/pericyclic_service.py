"""
Woodward-Hoffmann Orbital Symmetry & Hückel Frontier Molecular Orbital (FMO) Pericyclic Engine.
"""
import math
from typing import List, Tuple

from services.chemistry.app.models.pericyclic import (
    ActivationMode,
    CycloadditionRequest,
    CycloadditionResponse,
    ElectrocyclizationRequest,
    ElectrocyclizationResponse,
    FrontierOrbitalLobe,
    PericyclicPreset,
    PericyclicReactionClass,
    SigmatropicRequest,
    SigmatropicResponse,
)


PERICYCLIC_PRESETS: Tuple[PericyclicPreset, ...] = (
    PericyclicPreset(
        id="butadiene-thermal",
        title="1,3-Butadiene -> Cyclobutene (Thermal 4pi)",
        reaction_class=PericyclicReactionClass.ELECTROCYCLIZATION,
        pi_electrons=4,
        component_a_electrons=4,
        component_b_electrons=0,
        activation_mode=ActivationMode.THERMAL,
        substrate_example="(2E,4Z)-hexa-2,4-diene",
        product_example="trans-3,4-dimethylcyclobutene",
        stereochemical_outcome="Conrotatory ring closure",
    ),
    PericyclicPreset(
        id="hexatriene-thermal",
        title="1,3,5-Hexatriene -> Cyclohexadiene (Thermal 6pi)",
        reaction_class=PericyclicReactionClass.ELECTROCYCLIZATION,
        pi_electrons=6,
        component_a_electrons=6,
        component_b_electrons=0,
        activation_mode=ActivationMode.THERMAL,
        substrate_example="(2E,4Z,6E)-octa-2,4,6-triene",
        product_example="cis-5,6-dimethylcyclohexa-1,3-diene",
        stereochemical_outcome="Disrotatory ring closure",
    ),
    PericyclicPreset(
        id="diels-alder-4plus2",
        title="Diels-Alder [4+2] Cycloaddition (Thermal)",
        reaction_class=PericyclicReactionClass.CYCLOADDITION,
        pi_electrons=6,
        component_a_electrons=4,
        component_b_electrons=2,
        activation_mode=ActivationMode.THERMAL,
        substrate_example="Cyclopentadiene + Maleic anhydride",
        product_example="Endo-norbornene bicyclic adduct",
        stereochemical_outcome="[4s + 2s] Suprafacial-Suprafacial Allowed",
    ),
    PericyclicPreset(
        id="photochemical-2plus2",
        title="Photochemical [2+2] Alkene Cycloaddition",
        reaction_class=PericyclicReactionClass.CYCLOADDITION,
        pi_electrons=4,
        component_a_electrons=2,
        component_b_electrons=2,
        activation_mode=ActivationMode.PHOTOCHEMICAL,
        substrate_example="Two Ethene / Enone Alkenes + hv",
        product_example="Substituted Cyclobutane Ring",
        stereochemical_outcome="[2s + 2s] Photochemically Allowed (Excited HOMO*)",
    ),
    PericyclicPreset(
        id="cope-rearrangement",
        title="Cope / Claisen [3,3]-Sigmatropic Rearrangement",
        reaction_class=PericyclicReactionClass.SIGMATROPIC_SHIFT,
        pi_electrons=6,
        component_a_electrons=3,
        component_b_electrons=3,
        activation_mode=ActivationMode.THERMAL,
        substrate_example="1,5-Diene or Allyl Vinyl Ether",
        product_example="Chair Transition State Isomer",
        stereochemical_outcome="Thermally Allowed Suprafacial-Suprafacial (6e Aromatic TS)",
    ),
    PericyclicPreset(
        id="hydrogen-1-5-shift",
        title="[1,5]-Suprafacial Hydrogen Migration",
        reaction_class=PericyclicReactionClass.SIGMATROPIC_SHIFT,
        pi_electrons=6,
        component_a_electrons=1,
        component_b_electrons=5,
        activation_mode=ActivationMode.THERMAL,
        substrate_example="5-Methylcyclopenta-1,3-diene",
        product_example="1- and 2-Methylcyclopenta-1,3-diene",
        stereochemical_outcome="Thermally Allowed Suprafacial Migration",
    ),
)


class PericyclicService:
    """Computes Hückel linear polyene FMO phases and Woodward-Hoffmann selection rules."""

    def list_presets(self) -> List[PericyclicPreset]:
        return list(PERICYCLIC_PRESETS)

    @staticmethod
    def _linear_polyene_fmo(pi_electrons: int, photochemical: bool) -> Tuple[int, List[FrontierOrbitalLobe]]:
        """
        Compute exact normalized Hückel LCAO coefficients c_{k,r} = sqrt(2/(N+1)) * sin(k*r*pi/(N+1))
        for ground-state HOMO (k_homo = N/2) vs excited-state HOMO* (k = N/2 + 1).
        """
        n_atoms = pi_electrons
        if n_atoms % 2 != 0 or n_atoms < 2:
            raise ValueError("Conjugated neutral polyene requires an even number of pi electrons >= 2.")

        k_homo = n_atoms // 2
        k_lumo = k_homo + 1
        active_k = k_lumo if photochemical else k_homo
        norm = math.sqrt(2.0 / (n_atoms + 1))

        lobes: List[FrontierOrbitalLobe] = []
        for r in range(1, n_atoms + 1):
            c_homo = norm * math.sin(active_k * r * math.pi / (n_atoms + 1))
            c_lumo = norm * math.sin((active_k + 1) * r * math.pi / (n_atoms + 1)) if active_k < n_atoms else -c_homo
            lobes.append(
                FrontierOrbitalLobe(
                    atom_index=r,
                    homo_coefficient=round(c_homo, 4),
                    homo_phase=1 if c_homo >= 0 else -1,
                    lumo_coefficient=round(c_lumo, 4),
                    lumo_phase=1 if c_lumo >= 0 else -1,
                )
            )
        return active_k, lobes

    def analyze_electrocyclization(self, req: ElectrocyclizationRequest) -> ElectrocyclizationResponse:
        if req.pi_electrons % 2 != 0:
            raise ValueError("Electrocyclization pi_electrons must be an even integer (e.g., 2, 4, 6, 8).")

        is_photo = req.activation_mode == ActivationMode.PHOTOCHEMICAL
        is_4n_plus_2 = (req.pi_electrons - 2) % 4 == 0
        active_k, lobes = self._linear_polyene_fmo(req.pi_electrons, photochemical=is_photo)

        same_phase_ends = lobes[0].homo_phase == lobes[-1].homo_phase
        if same_phase_ends:
            term_rel = "Symmetric Terminal Lobes (In-Phase)"
            rot_mode = "Disrotatory (Opposite Direction Rotation)"
        else:
            term_rel = "Antisymmetric Terminal Lobes (Out-of-Phase)"
            rot_mode = "Conrotatory (Same Direction Rotation)"

        # Substituent stereochemistry mapping:
        # E,Z (same outside orientation) -> Disrotatory gives cis; Conrotatory gives trans
        # E,E or Z,Z -> Disrotatory gives cis; Conrotatory gives trans? Check classic rule cleanly:
        # For (E,Z)-2,4-hexadiene (4pi thermal conrotatory -> trans; 6pi thermal disrotatory -> cis? Wait:)
        # Classic check: Draw outward substituents on termini. (E,E)-2,4-hexadiene has both Me pointing OUT.
        # Conrotatory twists both ends same direction (one Me goes UP, one Me goes DOWN -> trans? No! Wait:)
        # On (E,E)-2,4-hexadiene, BOTH methyls point away (OUT-OUT). Disrotatory turns left CW and right CCW -> both UP (cis)!
        # Conrotatory turns both CW -> one UP and one DOWN (trans)!
        # On (E,Z)-2,4-hexadiene (one OUT, one IN): Conrotatory gives cis; Disrotatory gives trans!
        cfg = req.substituent_config.upper().replace(" ", "")
        is_ez = cfg in ("E,Z", "Z,E")
        if rot_mode.startswith("Conrotatory"):
            ring_stereo = "cis-Substituted Ring Product (from E,Z) / trans (from E,E)" if is_ez else "trans-Substituted Ring Product"
        else:
            ring_stereo = "trans-Substituted Ring Product (from E,Z) / cis (from E,E)" if is_ez else "cis-Substituted Ring Product"

        sys_class = "4n+2 Hückel Polyene" if is_4n_plus_2 else "4n Polyene"
        frontier_name = f"Excited HOMO* (psi_{active_k})" if is_photo else f"Ground-State HOMO (psi_{active_k})"

        return ElectrocyclizationResponse(
            pi_electrons=req.pi_electrons,
            electron_system_class=sys_class,
            activation_mode=req.activation_mode,
            frontier_orbital_used=frontier_name,
            terminal_phase_relationship=term_rel,
            allowed_rotation_mode=rot_mode,
            predicted_ring_stereochemistry=ring_stereo,
            symmetry_status="Woodward-Hoffmann Symmetry-Allowed Concerted Ring Closure",
            homo_lobe_count=req.pi_electrons,
            orbital_lobes=lobes,
            explanation=(
                f"In a {req.pi_electrons}-pi {sys_class} under {req.activation_mode.value} activation, {frontier_name} "
                f"exhibits {term_rel.lower()}. Achieving constructive sigma-bond overlap across the forming bond requires {rot_mode.lower()}."
            ),
        )

    def analyze_cycloaddition(self, req: CycloadditionRequest) -> CycloadditionResponse:
        total_e = req.component_a_electrons + req.component_b_electrons
        is_4n_plus_2 = (total_e - 2) % 4 == 0
        is_photo = req.activation_mode == ActivationMode.PHOTOCHEMICAL
        geo_a = req.geometry_a.lower()
        geo_b = req.geometry_b.lower()
        both_same_type = geo_a == geo_b  # supra-supra or antara-antara (zero odd antarafacial flips mod 2)

        # General Woodward-Hoffmann rule:
        # Total (4q+2) electrons with even antarafacial components -> Thermally ALLOWED, Photochemically FORBIDDEN.
        # Total (4q) electrons with even antarafacial components -> Thermally FORBIDDEN, Photochemically ALLOWED.
        even_antara = 1 if both_same_type else 0
        if not is_photo:
            allowed = (is_4n_plus_2 and even_antara == 1) or ((not is_4n_plus_2) and even_antara == 0)
        else:
            allowed = ((not is_4n_plus_2) and even_antara == 1) or (is_4n_plus_2 and even_antara == 0)

        notation = f"[{req.component_a_electrons}{geo_a[0]} + {req.component_b_electrons}{geo_b[0]}]"
        sys_class = "4q + 2 Electron System" if is_4n_plus_2 else "4q Electron System"
        facial = f"{geo_a.capitalize()} + {geo_b.capitalize()}"

        endo_note = (
            "Secondary orbital overlap between diene C2/C3 and dienophile pi-substituent favors kinetically faster ENDO adduct."
            if req.component_a_electrons == 4 and req.component_b_electrons == 2 and allowed
            else "Geometric sterics and frontier orbital coefficients govern regioselectivity (Alder-Stein alignment)."
        )

        status_word = "SYMMETRY-ALLOWED" if allowed else "SYMMETRY-FORBIDDEN"
        return CycloadditionResponse(
            notation=notation,
            total_electrons=total_e,
            electron_system_class=sys_class,
            activation_mode=req.activation_mode,
            is_symmetry_allowed=allowed,
            facial_selection=facial,
            endo_rule_note=endo_note,
            explanation=(
                f"{notation} ({total_e} electrons, {sys_class}) under {req.activation_mode.value} conditions is {status_word} "
                f"by HOMO-LUMO phase matching."
            ),
        )

    def analyze_sigmatropic(self, req: SigmatropicRequest) -> SigmatropicResponse:
        total_e = req.order_i + req.order_j
        if total_e % 2 != 0:
            raise ValueError("Standard closed-shell neutral sigmatropic shift requires i + j to be even.")

        is_4n_plus_2 = (total_e - 2) % 4 == 0
        is_photo = req.activation_mode == ActivationMode.PHOTOCHEMICAL

        if not is_photo:
            supra_allowed = is_4n_plus_2
        else:
            supra_allowed = not is_4n_plus_2

        notation = f"[{req.order_i},{req.order_j}]-Sigmatropic Shift"

        if supra_allowed:
            pathway = "Suprafacial Migration Across Pi Framework"
            if req.order_i == 1 and not req.is_hydrogen_shift:
                stereo = "Retention of Configuration at Migrating Chiral Carbon"
            elif req.is_hydrogen_shift:
                stereo = "Spherical 1s Hydrogen Orbital Shifts Suprafacially (Sterically Unhindered)"
            else:
                stereo = "Chair-Like 6-Membered Aromatic Transition State (E-Alkene Predominates)"
        else:
            if req.is_hydrogen_shift:
                pathway = "Antarafacial Required (Geometrically Inaccessible for H 1s -> Effectively Forbidden)"
                stereo = "Blocked in rigid/small rings without photochemical excitation or stepwise diradical cleavage"
            else:
                pathway = "Suprafacial Migration WITH Inversion at Migrating Carbon (or Antarafacial Retention)"
                stereo = "Inversion of Configuration at Migrating Chiral Carbon (Allowed via p-lobe back-face overlap)"

        return SigmatropicResponse(
            notation=notation,
            total_mobile_electrons=total_e,
            activation_mode=req.activation_mode,
            allowed_pathway=pathway,
            migrating_group_stereochemistry=stereo,
            is_thermally_allowed_suprafacial=(is_4n_plus_2 and not is_photo),
            explanation=(
                f"{notation} involves {total_e} mobile electrons ({'4n+2' if is_4n_plus_2 else '4n'}). "
                f"Under {req.activation_mode.value} conditions: {pathway}."
            ),
        )
