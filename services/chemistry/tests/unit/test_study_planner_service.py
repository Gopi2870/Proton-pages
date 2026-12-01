"""
Unit tests for SuperMemo-2 (SM-2) Spaced Repetition Scheduler and Chemistry Flashcard Deck.
"""
import pytest
from services.chemistry.app.services.study_planner_service import (
    CHEMISTRY_FLASHCARDS,
    DEFAULT_TASKS,
    compute_sm2_schedule,
)


def test_sm2_progression_and_reset():
    # First recall success (quality=5) -> rep=1, interval=1 day, ef increases
    reps, interval, ef = compute_sm2_schedule(0, 0, 2.5, 5)
    assert reps == 1
    assert interval == 1
    assert ef == 2.6

    # Second recall success (quality=4) -> rep=2, interval=6 days, ef unchanged (0.1 - 0.1 = 0)
    reps2, interval2, ef2 = compute_sm2_schedule(reps, interval, ef, 4)
    assert reps2 == 2
    assert interval2 == 6
    assert ef2 == 2.6

    # Third recall success (quality=5) -> interval scales by EF
    reps3, interval3, ef3 = compute_sm2_schedule(reps2, interval2, ef2, 5)
    assert reps3 == 3
    assert interval3 == round(6 * 2.7)
    assert ef3 == 2.7

    # Failed recall (quality=1) -> resets repetitions to 0 and interval to 1 day
    reps4, interval4, ef4 = compute_sm2_schedule(reps3, interval3, ef3, 1)
    assert reps4 == 0
    assert interval4 == 1
    assert ef4 < ef3


def test_sm2_easiness_floor_and_validation():
    ef = 1.4
    for _ in range(5):
        _, _, ef = compute_sm2_schedule(1, 1, ef, 0)
    assert ef == 1.3

    with pytest.raises(ValueError):
        compute_sm2_schedule(0, 0, 2.5, -1)

    with pytest.raises(ValueError):
        compute_sm2_schedule(0, 0, 2.5, 6)


def test_flashcard_deck_and_default_tasks_integrity():
    assert len(CHEMISTRY_FLASHCARDS) >= 10
    card_ids = [c.card_id for c in CHEMISTRY_FLASHCARDS]
    assert len(card_ids) == len(set(card_ids))
    for card in CHEMISTRY_FLASHCARDS:
        assert len(card.front_prompt.strip()) > 10
        assert len(card.back_answer.strip()) > 10
    assert len(DEFAULT_TASKS) >= 3
