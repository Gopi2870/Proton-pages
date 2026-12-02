"""
Multi-Domain Chemistry Problem & Worked-Solution Grading Service.
"""
from typing import List, Optional
from services.chemistry.app.data.problem_bank_data import CHEMISTRY_PROBLEMS
from services.chemistry.app.models.problem_bank import (
    ChemistryProblemSpec,
    ProblemAttemptRequest,
    ProblemAttemptResponse,
)


class ProblemBankService:
    """Provides curated chemistry problems and numerical tolerance grading."""

    def __init__(self) -> None:
        self._problems = {item["id"]: ChemistryProblemSpec(**item) for item in CHEMISTRY_PROBLEMS}

    def list_problems(self, domain: Optional[str] = None) -> List[ChemistryProblemSpec]:
        items = list(self._problems.values())
        if domain:
            return [p for p in items if p.domain == domain]
        return items

    def grade_attempt(self, req: ProblemAttemptRequest) -> ProblemAttemptResponse:
        if req.problem_id not in self._problems:
            raise KeyError(f"Unknown problem_id: {req.problem_id}")

        prob = self._problems[req.problem_id]
        is_correct = abs(req.submitted_answer - prob.answer) <= prob.tolerance
        return ProblemAttemptResponse(
            problem_id=prob.id,
            correct=is_correct,
            submitted_answer=req.submitted_answer,
            expected_answer=prob.answer,
            units=prob.units,
            worked_solution=prob.worked_solution,
        )
