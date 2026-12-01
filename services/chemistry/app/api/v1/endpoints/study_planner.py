"""
FastAPI Endpoints for Student Study Planner Tasks and SM-2 Spaced Repetition Flashcards.
Mounted under /api/v1/education/student
"""
from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from services.chemistry.app.core.dependencies import get_current_user_or_guest
from services.chemistry.app.db.models.user import User
from services.chemistry.app.db.session import get_db
from services.chemistry.app.schemas.study_planner import (
    FlashcardReviewRequest,
    FlashcardReviewResponse,
    StudyPlannerOverviewOut,
    StudyTaskCreate,
    StudyTaskOut,
    StudyTaskUpdate,
)
from services.chemistry.app.services.study_planner_service import StudyPlannerService

router = APIRouter(prefix="/education/student", tags=["Education Study Planner"])
service = StudyPlannerService()


@router.get("/study-plan", response_model=StudyPlannerOverviewOut)
def get_study_plan_overview(
    user: User = Depends(get_current_user_or_guest),
    db: Session = Depends(get_db),
):
    """Retrieve persisted study tasks and due SM-2 spaced repetition chemistry flashcards."""
    return service.get_overview(db=db, user_id=user.id)


@router.post("/study-plan/tasks", response_model=StudyTaskOut, status_code=status.HTTP_201_CREATED)
def create_study_task(
    payload: StudyTaskCreate,
    user: User = Depends(get_current_user_or_guest),
    db: Session = Depends(get_db),
):
    """Create a scheduled chemistry study block for the learner."""
    return service.create_task(db=db, user_id=user.id, payload=payload)


@router.patch("/study-plan/tasks/{task_id}", response_model=StudyTaskOut)
def update_study_task(
    task_id: str,
    payload: StudyTaskUpdate,
    user: User = Depends(get_current_user_or_guest),
    db: Session = Depends(get_db),
):
    """Update or toggle completion of a user-owned study task."""
    updated = service.update_task(db=db, user_id=user.id, task_id=task_id, payload=payload)
    if updated is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Study task not found.")
    return updated


@router.delete("/study-plan/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_study_task(
    task_id: str,
    user: User = Depends(get_current_user_or_guest),
    db: Session = Depends(get_db),
):
    """Delete a user-owned study task."""
    deleted = service.delete_task(db=db, user_id=user.id, task_id=task_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Study task not found.")
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/flashcards/{card_id}/review", response_model=FlashcardReviewResponse)
def review_flashcard(
    card_id: str,
    payload: FlashcardReviewRequest,
    user: User = Depends(get_current_user_or_guest),
    db: Session = Depends(get_db),
):
    """Record a spaced repetition recall rating (0-5) and compute the next SM-2 review interval."""
    result = service.review_flashcard(db=db, user_id=user.id, card_id=card_id, quality=payload.quality)
    if result is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Flashcard '{card_id}' not found.")
    return result
