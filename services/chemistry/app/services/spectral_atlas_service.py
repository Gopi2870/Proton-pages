"""
Service Layer for Multi-Technique Spectral Correlation Atlas & Peak Scoring Engine.
"""
from typing import List, Optional

from services.chemistry.app.data.spectral_atlas_data import SPECTRAL_MOTIF_ATLAS
from services.chemistry.app.models.spectral_atlas import (
    SpectralCandidateMatch,
    SpectralDiagnosisRequest,
    SpectralDiagnosisResponse,
    SpectralMotifSpec,
)


class SpectralAtlasService:
    """Queries functional-group spectroscopic windows and ranks diagnostic peak combinations."""

    def __init__(self) -> None:
        self._motifs = [SpectralMotifSpec(**m) for m in SPECTRAL_MOTIF_ATLAS]

    def list_motifs(self, search: Optional[str] = None) -> List[SpectralMotifSpec]:
        if not search:
            return list(self._motifs)
        q = search.strip().lower()
        return [
            m
            for m in self._motifs
            if q in m.functional_group.lower()
            or q in m.category.lower()
            or q in m.diagnostic_notes.lower()
        ]

    def diagnose_peaks(self, req: SpectralDiagnosisRequest) -> SpectralDiagnosisResponse:
        active_criteria = sum(
            v is not None
            for v in (req.observed_ir_cm1, req.observed_1h_ppm, req.observed_13c_ppm, req.observed_ms_ion)
        )
        if active_criteria == 0:
            raise ValueError("Provide at least one observed IR, 1H NMR, 13C NMR, or MS peak.")

        matches: List[SpectralCandidateMatch] = []
        for motif in self._motifs:
            score = 0.0
            hits: List[str] = []

            if req.observed_ir_cm1 is not None:
                if (motif.ir_min_cm1 - 10.0) <= req.observed_ir_cm1 <= (motif.ir_max_cm1 + 10.0):
                    score += 35.0
                    hits.append(
                        f"IR {req.observed_ir_cm1:.0f} cm^-1 fits {motif.ir_min_cm1:.0f}-{motif.ir_max_cm1:.0f}"
                    )

            if req.observed_1h_ppm is not None:
                if (motif.nmr_1h_min_ppm - 0.15) <= req.observed_1h_ppm <= (motif.nmr_1h_max_ppm + 0.15):
                    score += 30.0
                    hits.append(
                        f"1H NMR {req.observed_1h_ppm:.2f} ppm fits {motif.nmr_1h_min_ppm}-{motif.nmr_1h_max_ppm}"
                    )

            if req.observed_13c_ppm is not None:
                if (motif.nmr_13c_min_ppm - 2.0) <= req.observed_13c_ppm <= (motif.nmr_13c_max_ppm + 2.0):
                    score += 25.0
                    hits.append(
                        f"13C NMR {req.observed_13c_ppm:.1f} ppm fits {motif.nmr_13c_min_ppm}-{motif.nmr_13c_max_ppm}"
                    )

            if req.observed_ms_ion is not None:
                if req.observed_ms_ion in motif.ms_diagnostic_ions:
                    score += 20.0
                    hits.append(f"EI-MS diagnostic fragment m/z {req.observed_ms_ion}")

            if hits:
                max_possible = (
                    (35.0 if req.observed_ir_cm1 is not None else 0.0)
                    + (30.0 if req.observed_1h_ppm is not None else 0.0)
                    + (25.0 if req.observed_13c_ppm is not None else 0.0)
                    + (20.0 if req.observed_ms_ion is not None else 0.0)
                )
                confidence = min(100.0, round((score / max(1.0, max_possible)) * 100.0, 1))
                matches.append(
                    SpectralCandidateMatch(
                        motif=motif,
                        confidence_score=confidence,
                        matched_signals=hits,
                    )
                )

        matches.sort(key=lambda m: (-m.confidence_score, -len(m.matched_signals)))
        return SpectralDiagnosisResponse(
            query=req,
            total_candidates=len(matches),
            matches=matches,
        )
