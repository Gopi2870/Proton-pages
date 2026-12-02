"""
Unit Tests for Multi-Domain Chemistry Problem & Solution Bank.
"""
import pytest

from services.chemistry.app.models.problem_bank import ProblemAttemptRequest
from services.chemistry.app.services.problem_bank_service import ProblemBankService


def test_problem_bank_listing_and_grading():
    svc = ProblemBankService()
    all_probs = svc.list_problems()
    assert len(all_probs) >= 8

    eq_probs = svc.list_problems(domain="equilibrium")
    assert len(eq_probs) >= 2

    ok = svc.grade_attempt(ProblemAttemptRequest(problem_id="eq-02", submitted_answer=4.96))
    assert ok.correct is True

    bad = svc.grade_attempt(ProblemAttemptRequest(problem_id="eq-02", submitted_answer=2.0))
    assert bad.correct is False

    with pytest.raises(KeyError):
        svc.grade_attempt(ProblemAttemptRequest(problem_id="unknown-prob", submitted_answer=1.0))
