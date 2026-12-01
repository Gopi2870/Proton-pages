"""
Pydantic Schemas for Study Planner Tasks and SM-2 Spaced Repetition Flashcards.
"""
from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field


PriorityLevel = Literal["High", "Medium", "Low"]


class StudyTaskCreate(BaseModel):
    course_code: str = Field(..., min_length=2, max_length=32)
    topic: str = Field(..., min_length=3, max_length=200)
    time_window: str = Field("Flexible", min_length=2, max_length=64)
    duration_minutes: int = Field(45, ge=5, le=480)
    priority: PriorityLevel = "Medium"


class StudyTaskUpdate(BaseModel):
    course_code: Optional[str] = Field(None, min_length=2, max_length=32)
    topic: Optional[str] = Field(None, min_length=3, max_length=200)
    time_window: Optional[str] = Field(None, min_length=2, max_length=64)
    duration_minutes: Optional[int] = Field(None, ge=5, le=480)
    priority: Optional[PriorityLevel] = None
    completed: Optional[bool] = None


class StudyTaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    course_code: str
    topic: str
    time_window: str
    duration_minutes: int
    priority: str
    completed: bool
    created_at: datetime


class FlashcardItemOut(BaseModel):
    card_id: str
    domain: str
    course_code: str
    front_prompt: str
    back_answer: str
    repetitions: int = 0
    interval_days: int = 0
    easiness_factor: float = 2.5
    is_due: bool = True
    next_review_at: Optional[datetime] = None


class FlashcardReviewRequest(BaseModel):
    quality: int = Field(..., ge=0, le=5, description="SM-2 recall quality score from 0 (blackout) to 5 (perfect).")


class FlashcardReviewResponse(BaseModel):
    card_id: str
    quality: int
    repetitions: int
    interval_days: int
    easiness_factor: float
    next_review_at: datetime


class StudyPlannerOverviewOut(BaseModel):
    planned_minutes: int
    completed_minutes: int
    completed_tasks_count: int
    total_tasks_count: int
    due_flashcards_count: int
    tasks: List[StudyTaskOut]
    flashcards: List[FlashcardItemOut]
