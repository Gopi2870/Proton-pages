"""
Pydantic models for Multi-Domain Chemistry Problem & Solution Bank.
"""
from pydantic import BaseModel, Field


class ChemistryProblemSpec(BaseModel):
    id: str
    domain: str
    difficulty: str
    title: str
    prompt: str
    equation: str
    answer: float
    tolerance: float
    units: str
    worked_solution: str


class ProblemAttemptRequest(BaseModel):
    problem_id: str = Field("eq-01", description="Problem identifier")
    submitted_answer: float = Field(..., description="Student numerical answer")


class ProblemAttemptResponse(BaseModel):
    problem_id: str
    correct: bool
    submitted_answer: float
    expected_answer: float
    units: str
    worked_solution: str
