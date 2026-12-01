"""
Service Layer for Organic Retrosynthesis Analysis & Protecting Group Orthogonality Auditing.
"""
from typing import Dict, List, Optional

from services.chemistry.app.data.retrosynthesis_data import (
    DISCONNECTION_TRANSFORMS,
    PROTECTING_GROUPS,
    SYNTHESIS_TARGETS,
)
from services.chemistry.app.models.retrosynthesis import (
    DisconnectionTransform,
    ProtectingGroupCheckRequest,
    ProtectingGroupCheckResponse,
    ProtectingGroupEntry,
    SynthesisStep,
    SynthesisTargetDetail,
    SynthesisTargetSummary,
)

CONDITION_ATTR_MAP: Dict[str, str] = {
    "strong_acid": "stable_strong_acid",
    "strong_base": "stable_strong_base",
    "grignard": "stable_grignard",
    "lah": "stable_lah",
    "pd_h2": "stable_pd_h2",
    "fluoride": "stable_fluoride",
}


class RetrosynthesisService:
    """Computes multi-step organic synthesis metrics and orthogonal protecting group audits."""

    def __init__(self) -> None:
        self._transforms = [DisconnectionTransform(**t) for t in DISCONNECTION_TRANSFORMS]
        self._pgs = [ProtectingGroupEntry(**p) for p in PROTECTING_GROUPS]
        self._pg_by_id: Dict[str, ProtectingGroupEntry] = {p.id: p for p in self._pgs}
        self._targets: Dict[str, dict] = {t["id"]: t for t in SYNTHESIS_TARGETS}

    @staticmethod
    def _compute_overall_yield(steps: List[SynthesisStep]) -> float:
        prod = 1.0
        for s in steps:
            prod *= s.yield_pct / 100.0
        return round(prod * 100.0, 2)

    @staticmethod
    def _compute_atom_economy(target_mw: float, feedstock_mw: float) -> float:
        if feedstock_mw <= 0:
            return 0.0
        return round(min(100.0, (target_mw / feedstock_mw) * 100.0), 2)

    def list_transforms(self, category: Optional[str] = None) -> List[DisconnectionTransform]:
        if not category:
            return list(self._transforms)
        q = category.strip().lower()
        return [t for t in self._transforms if q in t.category.lower() or q in t.name.lower()]

    def list_protecting_groups(self) -> List[ProtectingGroupEntry]:
        return list(self._pgs)

    def list_targets(self, search: Optional[str] = None) -> List[SynthesisTargetSummary]:
        summaries: List[SynthesisTargetSummary] = []
        q = search.strip().lower() if search else None
        for t in SYNTHESIS_TARGETS:
            if q and q not in t["name"].lower() and q not in t["formula"].lower():
                continue
            steps = [SynthesisStep(**s) for s in t["steps"]]
            summaries.append(
                SynthesisTargetSummary(
                    id=t["id"],
                    name=t["name"],
                    formula=t["formula"],
                    target_mw=t["target_mw"],
                    difficulty=t["difficulty"],
                    step_count=len(steps),
                    overall_yield_pct=self._compute_overall_yield(steps),
                    atom_economy_pct=self._compute_atom_economy(
                        t["target_mw"], t["starting_feedstock_mw"]
                    ),
                )
            )
        return summaries

    def get_target_detail(self, target_id: str) -> SynthesisTargetDetail:
        t = self._targets.get(target_id)
        if t is None:
            raise KeyError(f"Unknown synthesis target '{target_id}'.")
        steps = [SynthesisStep(**s) for s in t["steps"]]
        return SynthesisTargetDetail(
            id=t["id"],
            name=t["name"],
            formula=t["formula"],
            target_mw=t["target_mw"],
            starting_feedstock_mw=t["starting_feedstock_mw"],
            difficulty=t["difficulty"],
            description=t["description"],
            step_count=len(steps),
            overall_yield_pct=self._compute_overall_yield(steps),
            atom_economy_pct=self._compute_atom_economy(
                t["target_mw"], t["starting_feedstock_mw"]
            ),
            steps=steps,
        )

    def check_protecting_group(
        self, req: ProtectingGroupCheckRequest
    ) -> ProtectingGroupCheckResponse:
        pg = self._pg_by_id.get(req.protecting_group_id)
        if pg is None:
            raise KeyError(f"Unknown protecting group ID '{req.protecting_group_id}'.")

        valid_attrs: List[str] = []
        failed: List[str] = []
        for cond in req.planned_conditions:
            attr = CONDITION_ATTR_MAP.get(cond.strip().lower())
            if not attr:
                raise ValueError(f"Unsupported reagent condition '{cond}'.")
            valid_attrs.append(attr)
            if not getattr(pg, attr):
                failed.append(cond)

        compatible = len(failed) == 0
        substrate_key = pg.protects.split()[0].lower()
        orthogonal = [
            cand.id
            for cand in self._pgs
            if cand.id != pg.id
            and substrate_key in cand.protects.lower()
            and all(getattr(cand, attr) for attr in valid_attrs)
        ]

        if compatible:
            summary = (
                f"{pg.name} survives all {len(req.planned_conditions)} planned step(s) "
                f"and cleaves cleanly under {pg.deprotect_reagents}."
            )
        else:
            summary = (
                f"{pg.name} is labile to {', '.join(failed)}. "
                + (
                    f"Orthogonal replacements: {', '.join(orthogonal)}."
                    if orthogonal
                    else "Re-order protection sequence to avoid incompatible steps."
                )
            )

        return ProtectingGroupCheckResponse(
            protecting_group=pg,
            compatible=compatible,
            failed_conditions=failed,
            recommended_orthogonal_ids=orthogonal,
            summary=summary,
        )
