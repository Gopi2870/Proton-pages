"""
Cognitive Study Planner Service & Authentic SM-2 Spaced Repetition Scheduler for Chemistry Mastery.
"""
import uuid
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional, Tuple
from sqlalchemy.orm import Session

from services.chemistry.app.db.models.study_planner import FlashcardProgress, StudyPlanTask
from services.chemistry.app.schemas.study_planner import (
    FlashcardItemOut,
    FlashcardReviewResponse,
    StudyPlannerOverviewOut,
    StudyTaskCreate,
    StudyTaskOut,
    StudyTaskUpdate,
)


@dataclass(frozen=True)
class _FlashcardSpec:
    card_id: str
    domain: str
    course_code: str
    front_prompt: str
    back_answer: str


DEFAULT_TASKS: tuple[dict, ...] = (
    {
        "course_code": "CHEM 204",
        "topic": "Compare E1 vs E2 Zaitsev elimination regiochemistry and anti-periplanar geometry",
        "time_window": "09:00 - 10:00",
        "duration_minutes": 60,
        "priority": "High",
    },
    {
        "course_code": "CHEM 102",
        "topic": "Henderson-Hasselbalch polyprotic buffer capacity practice problems",
        "time_window": "11:00 - 12:00",
        "duration_minutes": 60,
        "priority": "High",
    },
    {
        "course_code": "CHEM 331",
        "topic": "Derive thermodynamic Maxwell relations from dU, dH, dA, and dG differentials",
        "time_window": "14:00 - 15:15",
        "duration_minutes": 75,
        "priority": "Medium",
    },
)


CHEMISTRY_FLASHCARDS: tuple[_FlashcardSpec, ...] = (
    _FlashcardSpec(
        card_id="fc-sn2-rate",
        domain="Organic Reaction Mechanisms",
        course_code="CHEM 204",
        front_prompt="Write the SN2 rate law and describe the stereochemical consequence at a chiral center.",
        back_answer="Rate = k[Substrate][Nucleophile] (second-order). Concerted 180-deg backside attack produces 100% Walden inversion.",
    ),
    _FlashcardSpec(
        card_id="fc-e2-geometry",
        domain="Organic Reaction Mechanisms",
        course_code="CHEM 204",
        front_prompt="What dihedral angle between the departing leaving group and beta-hydrogen is required for concerted E2 elimination?",
        back_answer="180 degrees (anti-periplanar geometry), ensuring parallel p-orbital overlap as the pi bond forms.",
    ),
    _FlashcardSpec(
        card_id="fc-hh-buffer",
        domain="Acid-Base & Equilibrium",
        course_code="CHEM 102",
        front_prompt="State the Henderson-Hasselbalch equation and the optimal effective pH buffering window.",
        back_answer="pH = pKa + log10([A-]/[HA]); effective buffer range is pKa +/- 1.0 unit where conjugate ratio lies between 1:10 and 10:1.",
    ),
    _FlashcardSpec(
        card_id="fc-vant-hoff",
        domain="Thermodynamics & Kinetics",
        course_code="CHEM 331",
        front_prompt="How does increasing temperature shift an exothermic reaction's equilibrium constant K_eq?",
        back_answer="Decreases K_eq (per van 't Hoff: d(ln K)/dT = deltaH^o / (RT^2); since deltaH^o < 0, slope with T is negative).",
    ),
    _FlashcardSpec(
        card_id="fc-arrhenius-cat",
        domain="Thermodynamics & Kinetics",
        course_code="CHEM 331",
        front_prompt="Does a homogeneous catalyst change deltaG_rxn^o or equilibrium composition? Explain.",
        back_answer="No. A catalyst lowers activation energy Ea for both forward and reverse directions equally without altering reactant/product thermodynamic states.",
    ),
    _FlashcardSpec(
        card_id="fc-ftir-carbonyl",
        domain="Spectroscopic Structure Elucidation",
        course_code="CHEM 245",
        front_prompt="Rank approximate FTIR C=O stretching wavenumbers for amides, conjugated ketones, ketones, and esters.",
        back_answer="Esters (~1740 cm^-1) > saturated ketones (~1715 cm^-1) > conjugated ketones (~1680 cm^-1) > amides (~1650 cm^-1 due to resonance).",
    ),
    _FlashcardSpec(
        card_id="fc-nmr-nplus1",
        domain="Spectroscopic Structure Elucidation",
        course_code="CHEM 245",
        front_prompt="Under what condition does the 1H NMR n+1 multiplicity rule hold directly?",
        back_answer="First-order weak coupling where delta_nu / J > 10 among spin-1/2 nuclei with equivalent vicinal coupling constants J.",
    ),
    _FlashcardSpec(
        card_id="fc-cft-oct",
        domain="Inorganic & Quantum Chemistry",
        course_code="CHEM 351",
        front_prompt="In an octahedral crystal field, which d-orbitals form the higher-energy e_g set and why?",
        back_answer="dz2 and dx2-y2 form e_g (+0.6 delta_o) because their lobes point directly along Cartesian axes toward incoming ligands.",
    ),
    _FlashcardSpec(
        card_id="fc-nernst-298",
        domain="Inorganic & Quantum Chemistry",
        course_code="CHEM 351",
        front_prompt="Write the simplified base-10 Nernst equation at 298.15 K.",
        back_answer="E = E^o - (0.05916 V / n) * log10(Q), where n is moles of electrons transferred per reaction equivalent.",
    ),
    _FlashcardSpec(
        card_id="fc-quantum-nodes",
        domain="Inorganic & Quantum Chemistry",
        course_code="CHEM 351",
        front_prompt="Give the formulas for radial nodes, angular nodes, and total nodes in atomic orbital (n, l).",
        back_answer="Angular nodes = l; Radial nodes = n - l - 1; Total nodes = n - 1.",
    ),
)


def compute_sm2_schedule(
    repetitions: int,
    interval_days: int,
    easiness_factor: float,
    quality: int,
) -> Tuple[int, int, float]:
    """
    Execute the SuperMemo-2 (SM-2) spaced repetition update rule.

    Args:
        repetitions: Consecutive successful recall count (>= 3).
        interval_days: Previous inter-review interval in days.
        easiness_factor: Previous EF (>= 1.3).
        quality: User recall grade in [0, 5].

    Returns:
        Tuple of (new_repetitions, new_interval_days, new_easiness_factor).
    """
    if quality < 0 or quality > 5:
        raise ValueError("SM-2 quality rating must be an integer between 0 and 5.")

    new_ef = easiness_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    new_ef = round(max(1.3, new_ef), 2)

    if quality < 3:
        new_reps = 0
        new_interval = 1
    else:
        new_reps = repetitions + 1
        if new_reps == 1:
            new_interval = 1
        elif new_reps == 2:
            new_interval = 6
        else:
            base = interval_days if interval_days > 0 else 6
            new_interval = max(1, round(base * new_ef))

    return new_reps, new_interval, new_ef


def _normalize_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


class StudyPlannerService:
    """Service layer managing learner study blocks and SM-2 flashcard review state."""

    def __init__(self) -> None:
        self._cards: Dict[str, _FlashcardSpec] = {c.card_id: c for c in CHEMISTRY_FLASHCARDS}

    def _seed_defaults_if_empty(self, db: Session, user_id: str) -> List[StudyPlanTask]:
        existing = (
            db.query(StudyPlanTask)
            .filter(StudyPlanTask.user_id == user_id)
            .order_by(StudyPlanTask.created_at.asc())
            .all()
        )
        if existing:
            return existing

        now = datetime.now(timezone.utc)
        seeded: List[StudyPlanTask] = []
        for idx, spec in enumerate(DEFAULT_TASKS):
            task = StudyPlanTask(
                id=str(uuid.uuid4()),
                user_id=user_id,
                course_code=spec["course_code"],
                topic=spec["topic"],
                time_window=spec["time_window"],
                duration_minutes=spec["duration_minutes"],
                priority=spec["priority"],
                completed=False,
                created_at=now + timedelta(seconds=idx),
            )
            db.add(task)
            seeded.append(task)
        db.commit()
        for task in seeded:
            db.refresh(task)
        return seeded

    def get_overview(self, db: Session, user_id: str) -> StudyPlannerOverviewOut:
        tasks = self._seed_defaults_if_empty(db, user_id)
        progress_rows = {
            row.card_id: row
            for row in db.query(FlashcardProgress).filter(FlashcardProgress.user_id == user_id).all()
        }
        now = datetime.now(timezone.utc)

        flashcards: List[FlashcardItemOut] = []
        due_count = 0
        for spec in CHEMISTRY_FLASHCARDS:
            prog = progress_rows.get(spec.card_id)
            if prog is None:
                is_due = True
                next_rev = None
                reps = 0
                interval = 0
                ef = 2.5
            else:
                next_rev_utc = _normalize_utc(prog.next_review_at)
                is_due = next_rev_utc <= now
                next_rev = next_rev_utc
                reps = prog.repetitions
                interval = prog.interval_days
                ef = prog.easiness_factor
            if is_due:
                due_count += 1
            flashcards.append(
                FlashcardItemOut(
                    card_id=spec.card_id,
                    domain=spec.domain,
                    course_code=spec.course_code,
                    front_prompt=spec.front_prompt,
                    back_answer=spec.back_answer,
                    repetitions=reps,
                    interval_days=interval,
                    easiness_factor=ef,
                    is_due=is_due,
                    next_review_at=next_rev,
                )
            )

        planned_minutes = sum(t.duration_minutes for t in tasks)
        completed_tasks = [t for t in tasks if t.completed]
        completed_minutes = sum(t.duration_minutes for t in completed_tasks)

        return StudyPlannerOverviewOut(
            planned_minutes=planned_minutes,
            completed_minutes=completed_minutes,
            completed_tasks_count=len(completed_tasks),
            total_tasks_count=len(tasks),
            due_flashcards_count=due_count,
            tasks=[StudyTaskOut.model_validate(t) for t in tasks],
            flashcards=flashcards,
        )

    def create_task(self, db: Session, user_id: str, payload: StudyTaskCreate) -> StudyTaskOut:
        task = StudyPlanTask(
            id=str(uuid.uuid4()),
            user_id=user_id,
            course_code=payload.course_code.strip(),
            topic=payload.topic.strip(),
            time_window=payload.time_window.strip(),
            duration_minutes=payload.duration_minutes,
            priority=payload.priority,
            completed=False,
        )
        db.add(task)
        db.commit()
        db.refresh(task)
        return StudyTaskOut.model_validate(task)

    def update_task(
        self,
        db: Session,
        user_id: str,
        task_id: str,
        payload: StudyTaskUpdate,
    ) -> Optional[StudyTaskOut]:
        task = (
            db.query(StudyPlanTask)
            .filter(StudyPlanTask.id == task_id, StudyPlanTask.user_id == user_id)
            .first()
        )
        if task is None:
            return None

        updates = payload.model_dump(exclude_unset=True)
        for field, value in updates.items():
            setattr(task, field, value)

        db.commit()
        db.refresh(task)
        return StudyTaskOut.model_validate(task)

    def delete_task(self, db: Session, user_id: str, task_id: str) -> bool:
        task = (
            db.query(StudyPlanTask)
            .filter(StudyPlanTask.id == task_id, StudyPlanTask.user_id == user_id)
            .first()
        )
        if task is None:
            return False
        db.delete(task)
        db.commit()
        return True

    def review_flashcard(
        self,
        db: Session,
        user_id: str,
        card_id: str,
        quality: int,
    ) -> Optional[FlashcardReviewResponse]:
        if card_id not in self._cards:
            return None

        now = datetime.now(timezone.utc)
        prog = (
            db.query(FlashcardProgress)
            .filter(FlashcardProgress.user_id == user_id, FlashcardProgress.card_id == card_id)
            .first()
        )
        if prog is None:
            new_reps, new_interval, new_ef = compute_sm2_schedule(0, 0, 2.5, quality)
            next_review = now + timedelta(days=new_interval)
            prog = FlashcardProgress(
                id=str(uuid.uuid4()),
                user_id=user_id,
                card_id=card_id,
                repetitions=new_reps,
                interval_days=new_interval,
                easiness_factor=new_ef,
                next_review_at=next_review,
                last_reviewed_at=now,
            )
            db.add(prog)
        else:
            new_reps, new_interval, new_ef = compute_sm2_schedule(
                prog.repetitions,
                prog.interval_days,
                prog.easiness_factor,
                quality,
            )
            next_review = now + timedelta(days=new_interval)
            prog.repetitions = new_reps
            prog.interval_days = new_interval
            prog.easiness_factor = new_ef
            prog.next_review_at = next_review
            prog.last_reviewed_at = now

        db.commit()
        db.refresh(prog)

        return FlashcardReviewResponse(
            card_id=prog.card_id,
            quality=quality,
            repetitions=prog.repetitions,
            interval_days=prog.interval_days,
            easiness_factor=prog.easiness_factor,
            next_review_at=_normalize_utc(prog.next_review_at),
        )
