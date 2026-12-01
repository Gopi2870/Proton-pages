"""
FastAPI Endpoints for Student Chemistry Quizzes, Authoritative Grading, Mastery Telemetry, and Achievements.
Mounted at /api/v1/education
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from services.chemistry.app.core.dependencies import get_current_user_or_guest
from services.chemistry.app.db.models.user import User
from services.chemistry.app.db.session import get_db
from services.chemistry.app.schemas.quiz import (
    AchievementOut,
    QuestionCheckRequest,
    QuestionCheckResponse,
    QuizAttemptOut,
    QuizDetailOut,
    QuizSubmitRequest,
    QuizSummaryOut,
    StudentMasteryOverviewOut,
)
from services.chemistry.app.services.quiz_service import QuizService

router = APIRouter(prefix="/education", tags=["Education Quizzes & Mastery"])
quiz_service = QuizService()


@router.get("/quizzes", response_model=List[QuizSummaryOut])
def list_quizzes(
    domain: Optional[str] = Query(None, description="Filter quizzes by chemistry domain"),
    difficulty: Optional[str] = Query(None, description="Filter by Introductory, Intermediate, or Advanced"),
):
    """List available multi-domain chemistry assessments."""
    return quiz_service.list_quizzes(domain=domain, difficulty=difficulty)


@router.get("/quizzes/{quiz_id}", response_model=QuizDetailOut)
def get_quiz(quiz_id: str):
    """Fetch quiz questions and options without leaking the answer key."""
    quiz = quiz_service.get_quiz(quiz_id)
    if quiz is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Quiz '{quiz_id}' not found.")
    return quiz


@router.post("/quizzes/{quiz_id}/check", response_model=QuestionCheckResponse)
def check_quiz_question(quiz_id: str, payload: QuestionCheckRequest):
    """Formatively check a single question answer and return its scientific rationale."""
    try:
        result = quiz_service.check_single_question(
            quiz_id=quiz_id,
            question_id=payload.question_id,
            selected_option_id=payload.selected_option_id,
        )
    except KeyError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    if result is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Quiz '{quiz_id}' not found.")
    return result


@router.post("/quizzes/{quiz_id}/submit", response_model=QuizAttemptOut, status_code=status.HTTP_201_CREATED)
def submit_quiz(
    quiz_id: str,
    payload: QuizSubmitRequest,
    user: User = Depends(get_current_user_or_guest),
    db: Session = Depends(get_db),
):
    """Grade quiz submission server-side, persist attempt & domain mastery, and unlock eligible badges."""
    attempt = quiz_service.submit_quiz(
        db=db,
        user_id=user.id,
        quiz_id=quiz_id,
        answers=payload.answers,
        time_spent_seconds=payload.time_spent_seconds,
    )
    if attempt is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Quiz '{quiz_id}' not found.")
    return attempt


@router.get("/student/mastery", response_model=StudentMasteryOverviewOut)
def get_student_mastery(
    user: User = Depends(get_current_user_or_guest),
    db: Session = Depends(get_db),
):
    """Return persistent ACS-benchmarked domain mastery, estimated GPA, XP, and recent attempts."""
    return quiz_service.get_student_mastery(db=db, user_id=user.id)


@router.get("/student/achievements", response_model=List[AchievementOut])
def get_student_achievements(
    user: User = Depends(get_current_user_or_guest),
    db: Session = Depends(get_db),
):
    """List the full chemistry achievement badge catalog with earned unlock status for the learner."""
    return quiz_service.list_achievements(db=db, user_id=user.id)
