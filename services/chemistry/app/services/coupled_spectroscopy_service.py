"""
Coupled Multi-Technique Structure Elucidation Service (1H NMR + FTIR + EI-MS) & DBE Analyzer.
"""
import math
from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple

from services.chemistry.app.models.coupled_spectroscopy import (
    ElucidationVerifyResponse,
    FormulaDbeRequest,
    FormulaDbeResponse,
    IrPeakSpec,
    MsPeakSpec,
    NmrMultipletSpec,
    SpectralUnknownDetail,
    SpectralUnknownSummary,
    SpectrumPoint,
)


@dataclass(frozen=True)
class _UnknownRecord:
    id: str
    title: str
    formula: str
    dbe: int
    difficulty: str
    correct_structure: str
    candidate_structures: tuple[str, ...]
    ir_peaks: tuple[IrPeakSpec, ...]
    nmr_multiplets: tuple[NmrMultipletSpec, ...]
    ms_peaks: tuple[MsPeakSpec, ...]
    diagnostic_rationale: str


UNKNOWNS_BANK: tuple[_UnknownRecord, ...] = (
    _UnknownRecord(
        id="unk-ester-c4h8o2",
        title="Unknown A: Fruity Volatile Solvent (C4H8O2)",
        formula="C4H8O2",
        dbe=1,
        difficulty="Introductory",
        correct_structure="Ethyl acetate",
        candidate_structures=("Ethyl acetate", "Methyl propanoate", "Butanoic acid", "Butan-2-one + H2O"),
        ir_peaks=(
            IrPeakSpec(wavenumber_cm1=1742, transmittance_pct=12.0, shape="Sharp Strong", bond_assignment="Ester C=O stretch"),
            IrPeakSpec(wavenumber_cm1=1240, transmittance_pct=18.0, shape="Strong", bond_assignment="Acyl C-O stretch"),
            IrPeakSpec(wavenumber_cm1=2985, transmittance_pct=52.0, shape="Medium", bond_assignment="sp3 C-H stretch"),
        ),
        nmr_multiplets=(
            NmrMultipletSpec(shift_ppm=4.12, multiplicity="Quartet", splitting_lines=4, integration_h=2, j_coupling_hz=7.1, assignment="-OCH2CH3"),
            NmrMultipletSpec(shift_ppm=2.04, multiplicity="Singlet", splitting_lines=1, integration_h=3, j_coupling_hz=0.0, assignment="CH3C(=O)-"),
            NmrMultipletSpec(shift_ppm=1.26, multiplicity="Triplet", splitting_lines=3, integration_h=3, j_coupling_hz=7.1, assignment="-OCH2CH3"),
        ),
        ms_peaks=(
            MsPeakSpec(mz=88, relative_intensity=12.0, annotation="M+. (C4H8O2)"),
            MsPeakSpec(mz=73, relative_intensity=8.0, annotation="M - CH3"),
            MsPeakSpec(mz=61, relative_intensity=18.0, annotation="Protonated acetic acid (McLafferty-like)"),
            MsPeakSpec(mz=43, relative_intensity=100.0, annotation="[CH3C=O]+ Acylium base peak"),
        ),
        diagnostic_rationale="IR peak at 1742 cm^-1 confirms an unconjugated ester; deshielded 2H quartet at 4.12 ppm proves CH2 is directly attached to ester oxygen (Ethyl acetate).",
    ),
    _UnknownRecord(
        id="unk-acid-c3h6o2",
        title="Unknown B: Pungent Organic Acid (C3H6O2)",
        formula="C3H6O2",
        dbe=1,
        difficulty="Introductory",
        correct_structure="Propanoic acid",
        candidate_structures=("Propanoic acid", "Methyl acetate", "Ethyl formate", "1-Hydroxypropan-2-one"),
        ir_peaks=(
            IrPeakSpec(wavenumber_cm1=3050, transmittance_pct=24.0, shape="Very Broad (2500-3350 cm^-1)", bond_assignment="Carboxylic O-H dimer stretch"),
            IrPeakSpec(wavenumber_cm1=1712, transmittance_pct=10.0, shape="Sharp Strong", bond_assignment="Acid C=O stretch"),
        ),
        nmr_multiplets=(
            NmrMultipletSpec(shift_ppm=11.45, multiplicity="Singlet", splitting_lines=1, integration_h=1, j_coupling_hz=0.0, assignment="-COOH"),
            NmrMultipletSpec(shift_ppm=2.39, multiplicity="Quartet", splitting_lines=4, integration_h=2, j_coupling_hz=7.5, assignment="-CH2COOH"),
            NmrMultipletSpec(shift_ppm=1.16, multiplicity="Triplet", splitting_lines=3, integration_h=3, j_coupling_hz=7.5, assignment="-CH3"),
        ),
        ms_peaks=(
            MsPeakSpec(mz=74, relative_intensity=68.0, annotation="M+. (C3H6O2)"),
            MsPeakSpec(mz=57, relative_intensity=34.0, annotation="M - OH"),
            MsPeakSpec(mz=45, relative_intensity=62.0, annotation="[COOH]+"),
            MsPeakSpec(mz=29, relative_intensity=100.0, annotation="[CH3CH2]+"),
        ),
        diagnostic_rationale="Very broad 2500-3350 cm^-1 IR band paired with 11.45 ppm exchangeable 1H singlet identifies a carboxylic acid; ethyl quartet+triplet belongs to propanoic acid.",
    ),
    _UnknownRecord(
        id="unk-bromo-acetophenone",
        title="Unknown C: Halogenated Aromatic Ketone (C8H7BrO)",
        formula="C8H7BrO",
        dbe=5,
        difficulty="Intermediate",
        correct_structure="4-Bromoacetophenone",
        candidate_structures=("4-Bromoacetophenone", "2-Bromoacetophenone", "4-Bromobenzaldehyde", "alpha-Bromoacetophenone"),
        ir_peaks=(
            IrPeakSpec(wavenumber_cm1=1684, transmittance_pct=11.0, shape="Sharp Strong", bond_assignment="Conjugated aryl ketone C=O stretch"),
            IrPeakSpec(wavenumber_cm1=1588, transmittance_pct=26.0, shape="Sharp", bond_assignment="Aromatic ring C=C stretch"),
        ),
        nmr_multiplets=(
            NmrMultipletSpec(shift_ppm=7.82, multiplicity="Doublet", splitting_lines=2, integration_h=2, j_coupling_hz=8.5, assignment="Ortho aromatic H to C=O"),
            NmrMultipletSpec(shift_ppm=7.60, multiplicity="Doublet", splitting_lines=2, integration_h=2, j_coupling_hz=8.5, assignment="Ortho aromatic H to Br"),
            NmrMultipletSpec(shift_ppm=2.58, multiplicity="Singlet", splitting_lines=1, integration_h=3, j_coupling_hz=0.0, assignment="-C(=O)CH3"),
        ),
        ms_peaks=(
            MsPeakSpec(mz=200, relative_intensity=37.0, annotation="M+2 (81Br)"),
            MsPeakSpec(mz=198, relative_intensity=38.0, annotation="M+. (79Br) — 1:1 M/M+2 doublet"),
            MsPeakSpec(mz=185, relative_intensity=97.0, annotation="[M+2 - CH3]+"),
            MsPeakSpec(mz=183, relative_intensity=100.0, annotation="[M - CH3]+ Acylium"),
            MsPeakSpec(mz=155, relative_intensity=45.0, annotation="[C6H4Br]+"),
        ),
        diagnostic_rationale="1:1 M / M+2 pair (198/200) confirms one Br atom. Symmetric pair of 2H aromatic doublets (8.5 Hz) proves para-disubstitution, and C=O at 1684 cm^-1 with 3H singlet at 2.58 ppm identifies 4-bromoacetophenone.",
    ),
    _UnknownRecord(
        id="unk-cumene-c9h12",
        title="Unknown D: Monosubstituted Alkylbenzene (C9H12)",
        formula="C9H12",
        dbe=4,
        difficulty="Intermediate",
        correct_structure="Isopropylbenzene (Cumene)",
        candidate_structures=("Isopropylbenzene (Cumene)", "Propylbenzene", "1,3,5-Trimethylbenzene", "1-Ethyl-4-methylbenzene"),
        ir_peaks=(
            IrPeakSpec(wavenumber_cm1=3030, transmittance_pct=45.0, shape="Sharp", bond_assignment="Aromatic sp2 C-H stretch"),
            IrPeakSpec(wavenumber_cm1=1495, transmittance_pct=34.0, shape="Medium", bond_assignment="Aromatic C=C"),
            IrPeakSpec(wavenumber_cm1=760, transmittance_pct=22.0, shape="Strong", bond_assignment="Monosubstituted benzene out-of-plane bend"),
        ),
        nmr_multiplets=(
            NmrMultipletSpec(shift_ppm=7.24, multiplicity="Multiplet", splitting_lines=3, integration_h=5, j_coupling_hz=7.4, assignment="Monosubstituted phenyl ring"),
            NmrMultipletSpec(shift_ppm=2.90, multiplicity="Septet", splitting_lines=7, integration_h=1, j_coupling_hz=6.9, assignment="Benzylic -CH(CH3)2"),
            NmrMultipletSpec(shift_ppm=1.25, multiplicity="Doublet", splitting_lines=2, integration_h=6, j_coupling_hz=6.9, assignment="-CH(CH3)2 methyls"),
        ),
        ms_peaks=(
            MsPeakSpec(mz=120, relative_intensity=28.0, annotation="M+. (C9H12)"),
            MsPeakSpec(mz=105, relative_intensity=100.0, annotation="M - CH3 (Benzylic dimethyl carbocation)"),
            MsPeakSpec(mz=77, relative_intensity=22.0, annotation="[C6H5]+ Phenyl cation"),
        ),
        diagnostic_rationale="DBE = 4 with 5H multiplet at 7.24 ppm indicates monosubstituted benzene; diagnostic 1H septet (2.90 ppm) + 6H doublet (1.25 ppm) uniquely proves an isopropyl group (Cumene).",
    ),
    _UnknownRecord(
        id="unk-nitrile-c4h7n",
        title="Unknown E: Polar Aprotic Nitrile (C4H7N)",
        formula="C4H7N",
        dbe=2,
        difficulty="Intermediate",
        correct_structure="Butanenitrile",
        candidate_structures=("Butanenitrile", "2-Methylpropanenitrile", "Pyrrolidine (saturated)", "But-3-en-1-amine"),
        ir_peaks=(
            IrPeakSpec(wavenumber_cm1=2248, transmittance_pct=28.0, shape="Sharp Medium", bond_assignment="Aliphatic nitrile C triple-bond N stretch"),
            IrPeakSpec(wavenumber_cm1=2965, transmittance_pct=40.0, shape="Medium", bond_assignment="sp3 C-H stretch"),
        ),
        nmr_multiplets=(
            NmrMultipletSpec(shift_ppm=2.34, multiplicity="Triplet", splitting_lines=3, integration_h=2, j_coupling_hz=7.2, assignment="-CH2CN"),
            NmrMultipletSpec(shift_ppm=1.68, multiplicity="Sextet", splitting_lines=6, integration_h=2, j_coupling_hz=7.3, assignment="-CH2-CH2-CH3"),
            NmrMultipletSpec(shift_ppm=1.06, multiplicity="Triplet", splitting_lines=3, integration_h=3, j_coupling_hz=7.4, assignment="-CH3"),
        ),
        ms_peaks=(
            MsPeakSpec(mz=69, relative_intensity=14.0, annotation="M+. (C4H7N, odd MW => 1 N)"),
            MsPeakSpec(mz=41, relative_intensity=100.0, annotation="M - C2H4 (McLafferty-type elimination)"),
            MsPeakSpec(mz=29, relative_intensity=44.0, annotation="[C2H5]+"),
        ),
        diagnostic_rationale="Sharp IR peak at 2248 cm^-1 + odd molecular ion (69 m/z, 1 N, DBE=2) confirms a nitrile; n-propyl chain gives 2H triplet + 2H sextet + 3H triplet -> Butanenitrile.",
    ),
    _UnknownRecord(
        id="unk-ketone-c5h10o",
        title="Unknown F: Symmetric Solvent Ketone (C5H10O)",
        formula="C5H10O",
        dbe=1,
        difficulty="Introductory",
        correct_structure="Pentan-3-one (Diethyl ketone)",
        candidate_structures=("Pentan-3-one (Diethyl ketone)", "Pentan-2-one", "3-Methylbutan-2-one", "Pentanal"),
        ir_peaks=(
            IrPeakSpec(wavenumber_cm1=1716, transmittance_pct=10.0, shape="Sharp Strong", bond_assignment="Acyclic ketone C=O stretch"),
        ),
        nmr_multiplets=(
            NmrMultipletSpec(shift_ppm=2.44, multiplicity="Quartet", splitting_lines=4, integration_h=4, j_coupling_hz=7.3, assignment="2x equivalent -CH2C(=O)"),
            NmrMultipletSpec(shift_ppm=1.06, multiplicity="Triplet", splitting_lines=3, integration_h=6, j_coupling_hz=7.3, assignment="2x equivalent -CH3"),
        ),
        ms_peaks=(
            MsPeakSpec(mz=86, relative_intensity=18.0, annotation="M+. (C5H10O)"),
            MsPeakSpec(mz=57, relative_intensity=100.0, annotation="[CH3CH2C=O]+ alpha-cleavage"),
            MsPeakSpec(mz=29, relative_intensity=72.0, annotation="[CH3CH2]+"),
        ),
        diagnostic_rationale="Only two 1H NMR signals (4H quartet + 6H triplet) reflects C2v molecular symmetry; base peak at m/z 57 (propanoyl cation) confirms Pentan-3-one.",
    ),
)


class CoupledSpectroscopyService:
    """Synthesizes coupled NMR/FTIR/MS data, grades structure identifications, and computes DBE."""

    def __init__(self) -> None:
        self._by_id: Dict[str, _UnknownRecord] = {u.id: u for u in UNKNOWNS_BANK}

    def list_unknowns(self) -> List[SpectralUnknownSummary]:
        return [
            SpectralUnknownSummary(
                id=u.id,
                title=u.title,
                formula=u.formula,
                dbe=u.dbe,
                difficulty=u.difficulty,
                candidate_structures=list(u.candidate_structures),
            )
            for u in UNKNOWNS_BANK
        ]

    @staticmethod
    def _pascal_weights(lines: int) -> List[float]:
        coeffs = [float(math.comb(lines - 1, k)) for k in range(lines)]
        total = sum(coeffs) or 1.0
        return [c / total for c in coeffs]

    def _synthesize_nmr_curve(
        self,
        multiplets: tuple[NmrMultipletSpec, ...],
        freq_mhz: float = 400.0,
    ) -> List[SpectrumPoint]:
        # Sample 0.0 to 12.0 ppm (step 0.05 ppm -> 241 points) with narrow Lorentzian peaks
        n_pts = 241
        gamma = 0.025
        curve: List[SpectrumPoint] = []
        for idx in range(n_pts):
            ppm = round(12.0 - (12.0 * idx) / (n_pts - 1), 3)
            intensity = 0.0
            for m in multiplets:
                weights = self._pascal_weights(m.splitting_lines)
                j_ppm = (m.j_coupling_hz / freq_mhz) if m.j_coupling_hz > 0 else 0.0
                center_shift = (m.splitting_lines - 1) / 2.0
                for line_idx, w in enumerate(weights):
                    delta_line = m.shift_ppm + (line_idx - center_shift) * j_ppm
                    amp = m.integration_h * w * 1.4
                    intensity += amp / (1.0 + ((ppm - delta_line) / gamma) ** 2)
            curve.append(SpectrumPoint(x=ppm, y=round(min(10.0, intensity), 4)))
        return curve

    @staticmethod
    def _synthesize_ir_curve(peaks: tuple[IrPeakSpec, ...]) -> List[SpectrumPoint]:
        # 4000 to 500 cm^-1 every 25 cm^-1 -> 141 points
        n_pts = 141
        curve: List[SpectrumPoint] = []
        for idx in range(n_pts):
            wn = 4000.0 - 25.0 * idx
            trans = 96.0
            for p in peaks:
                width = 240.0 if "Broad" in p.shape else 48.0
                depth = 96.0 - p.transmittance_pct
                trans -= depth / (1.0 + ((wn - p.wavenumber_cm1) / width) ** 2)
            curve.append(SpectrumPoint(x=wn, y=round(max(4.0, trans), 2)))
        return curve

    def get_unknown(self, unknown_id: str) -> Optional[SpectralUnknownDetail]:
        u = self._by_id.get(unknown_id)
        if u is None:
            return None
        return SpectralUnknownDetail(
            id=u.id,
            title=u.title,
            formula=u.formula,
            dbe=u.dbe,
            difficulty=u.difficulty,
            candidate_structures=list(u.candidate_structures),
            spectrometer_freq_mhz=400.0,
            ir_peaks=list(u.ir_peaks),
            nmr_multiplets=list(u.nmr_multiplets),
            ms_peaks=list(u.ms_peaks),
            nmr_spectrum_curve=self._synthesize_nmr_curve(u.nmr_multiplets),
            ir_spectrum_curve=self._synthesize_ir_curve(u.ir_peaks),
        )

    def verify_guess(self, unknown_id: str, selected_structure: str) -> Optional[ElucidationVerifyResponse]:
        u = self._by_id.get(unknown_id)
        if u is None:
            return None
        is_correct = selected_structure.strip().lower() == u.correct_structure.strip().lower()
        return ElucidationVerifyResponse(
            unknown_id=u.id,
            is_correct=is_correct,
            correct_structure=u.correct_structure,
            formula=u.formula,
            dbe=u.dbe,
            diagnostic_rationale=u.diagnostic_rationale,
        )

    def compute_dbe(self, req: FormulaDbeRequest) -> FormulaDbeResponse:
        dbe = req.carbon + 1.0 - (req.hydrogen + req.halogen - req.nitrogen) / 2.0
        mass = 12 * req.carbon + req.hydrogen + 14 * req.nitrogen + 16 * req.oxygen + 35 * req.halogen
        # Closed-shell neutral molecule has integer DBE >= 0 and agrees with Nitrogen Rule (even H+X parity == N parity)
        valence_parity_ok = (req.hydrogen + req.halogen) % 2 == (req.nitrogen % 2)
        valid = dbe >= 0.0 and valence_parity_ok

        parts = [f"C{req.carbon}" if req.carbon > 1 else "C"]
        if req.hydrogen > 0:
            parts.append(f"H{req.hydrogen}" if req.hydrogen > 1 else "H")
        if req.nitrogen > 0:
            parts.append(f"N{req.nitrogen}" if req.nitrogen > 1 else "N")
        if req.oxygen > 0:
            parts.append(f"O{req.oxygen}" if req.oxygen > 1 else "O")
        if req.halogen > 0:
            parts.append(f"X{req.halogen}" if req.halogen > 1 else "X")
        formula = "".join(parts)

        hints: List[str] = []
        if dbe >= 4:
            hints.append("DBE >= 4 strongly suggests a benzene ring (4) or polycyclic/alkyne unsaturation.")
        if dbe >= 1 and req.oxygen >= 1:
            hints.append("DBE >= 1 with oxygen permits a carbonyl (C=O), ring, or alkene.")
        if dbe == 0:
            hints.append("DBE = 0 indicates an acyclic saturated molecule (alkane/ether/alcohol/amine).")
        if req.nitrogen > 0 and dbe >= 2:
            hints.append("Verify nitrile (C triple N, 2 DBE) vs. amide (1 C=O + ring/double bond) around 2250 vs 1650 cm^-1.")

        n_note = (
            f"Nitrogen count = {req.nitrogen} ({'odd nominal MW' if req.nitrogen % 2 == 1 else 'even nominal MW'} for CHNO molecules)."
        )

        return FormulaDbeResponse(
            formula=formula,
            dbe=round(dbe, 2),
            nominal_mass=mass,
            even_electron_rule_valid=valid,
            nitrogen_rule_note=n_note,
            structural_hints=hints or ["Inspect 1H NMR shifts and FTIR functional windows to resolve isomers."],
        )
