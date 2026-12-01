"""
Pydantic Schemas for Chemistry Quizzes, Authoritative Grading, Mastery Telemetry, and Achievements.
"""
from datetime import datetime
from typing import Dict, List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field


DifficultyLevel = Literal["Introductory", "Intermediate", "Advanced"]


class QuizOptionOut(BaseModel):
    id: str
    label: str
    nomenclature: str


class QuizQuestionOut(BaseModel):
    id: str
    number: int
    topic: str
    subtopic: str
    difficulty: DifficultyLevel
    points: int
    prompt: str
    hint: str
    options: List[QuizOptionOut]


class QuizSummaryOut(BaseModel):
    id: str
    title: str
    course_code: str
    domain: str
    description: str
    difficulty: DifficultyLevel
    total_questions: int
    total_points: int
    time_limit_seconds: int


class QuizDetailOut(QuizSummaryOut):
    questions: List[QuizQuestionOut]


class QuestionCheckRequest(BaseModel):
    question_id: str = Field(..., min_length=1, max_length=64)
    selected_option_id: str = Field(..., min_length=1, max_length=64)


class QuestionCheckResponse(BaseModel):
    question_id: str
    selected_option_id: str
    is_correct: bool
    correct_option_id: str
    rationale: str
    points_possible: int


class QuizSubmitRequest(BaseModel):
    answers: Dict[str, str] = Field(default_factory=dict)
    time_spent_seconds: int = Field(0, ge=0, le=14400)


class QuestionResultOut(BaseModel):
    question_id: str
    number: int
    topic: str
    selected_option_id: Optional[str] = None
    correct_option_id: str
    is_correct: bool
    earned_points: int
    max_points: int
    rationale: str


class AchievementOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    badge_code: str
    title: str
    description: str
    category: str
    xp_reward: int
    unlocked: bool = False
    unlocked_at: Optional[datetime] = None


class QuizAttemptOut(BaseModel):
    id: str
    quiz_id: str
    quiz_title: str
    course_code: str
    domain: str
    earned_points: int
    max_points: int
    score_percent: float
    grade_tier: str
    time_spent_seconds: int
    submitted_at: datetime
    newly_unlocked_badges: List[AchievementOut] = Field(default_factory=list)
    question_results: List[QuestionResultOut] = Field(default_factory=list)


class QuizAttemptHistoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    quiz_id: str
    quiz_title: str
    course_code: str
    domain: str
    earned_points: int
    max_points: int
    score_percent: float
    time_spent_seconds: int
    submitted_at: datetime


class DomainMasteryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    domain: str
    attempts_count: int
    correct_count: int
    total_questions_seen: int
    mastery_percent: float
    status_label: str
    updated_at: Optional[datetime] = None


class StudentMasteryOverviewOut(BaseModel):
    overall_mastery_percent: float
    estimated_gpa: float
    acs_percentile_estimate: int
    total_attempts: int
    total_xp: int
    domains: List[DomainMasteryOut]
    recommended_quiz_ids: List[str]
    recent_attempts: List[QuizAttemptHistoryOut]
