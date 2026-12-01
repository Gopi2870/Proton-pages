"""
Unit tests for Chemistry Quiz Bank Integrity, Server-Side Grading, and Achievement Rules.
"""
import pytest
from services.chemistry.app.services.quiz_service import (
    ACHIEVEMENT_CATALOG,
    DOMAIN_ORDER,
    QUIZ_BANK,
    QuizService,
)


def test_quiz_bank_scientific_and_point_integrity():
    service = QuizService()
    assert len(QUIZ_BANK) >= 5
    seen_quiz_ids = set()
    for quiz in QUIZ_BANK:
        assert quiz.id not in seen_quiz_ids
        seen_quiz_ids.add(quiz.id)
        assert quiz.domain in DOMAIN_ORDER
        assert quiz.total_points == 100
        assert quiz.total_questions == len(quiz.questions)
        seen_q_ids = set()
        for q in quiz.questions:
            assert q.id not in seen_q_ids
            seen_q_ids.add(q.id)
            correct_options = [o for o in q.options if o.is_correct]
            assert len(correct_options) == 1, f"Question {q.id} must have exactly one correct option"
            assert len(q.hint.strip()) > 10
    assert len(service.list_quizzes()) == len(QUIZ_BANK)


def test_quiz_filters_and_answer_redaction():
    service = QuizService()
    organic = service.list_quizzes(domain="Organic Reaction")
    assert len(organic) == 1
    assert organic[0].id == "quiz-sn2-mechanisms"

    spectro = service.list_quizzes(domain="Spectroscopic")
    assert len(spectro) == 1
    assert spectro[0].id == "quiz-spectroscopy-elucidation"

    advanced = service.list_quizzes(difficulty="Advanced")
    assert {q.id for q in advanced} == {"quiz-spectroscopy-elucidation", "quiz-electrochem-quantum"}

    detail = service.get_quiz("quiz-sn2-mechanisms")
    assert detail is not None
    assert len(detail.questions) == 6
    # Ensure schema does not expose internal answer flags before submission
    for question in detail.questions:
        for opt in question.options:
            assert not hasattr(opt, "is_correct")
            assert not hasattr(opt, "rationale")


def test_check_single_question_outcomes():
    service = QuizService()
    correct_res = service.check_single_question("quiz-thermo-kinetics", "tk-1", "tk-1-b")
    assert correct_res is not None
    assert correct_res.is_correct is True
    assert correct_res.correct_option_id == "tk-1-b"
    assert "300 K" in correct_res.rationale

    wrong_res = service.check_single_question("quiz-thermo-kinetics", "tk-1", "tk-1-a")
    assert wrong_res is not None
    assert wrong_res.is_correct is False
    assert wrong_res.correct_option_id == "tk-1-b"

    assert service.check_single_question("nonexistent", "q1", "o1") is None

    with pytest.raises(KeyError):
        service.check_single_question("quiz-thermo-kinetics", "bad-q", "tk-1-a")

    with pytest.raises(ValueError):
        service.check_single_question("quiz-thermo-kinetics", "tk-1", "bad-opt")


def test_achievement_catalog_uniqueness():
    codes = [spec.badge_code for spec in ACHIEVEMENT_CATALOG]
    assert len(codes) == len(set(codes))
    assert len(codes) >= 8
