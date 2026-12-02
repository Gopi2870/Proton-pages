"""
API response schemas for Multi-Domain Chemistry Problem Bank.
"""
from typing import List
from pydantic import BaseModel
from services.chemistry.app.models.problem_bank import (
    ChemistryProblemSpec,
    ProblemAttemptResponse,
)


class ChemistryProblemsListResponse(BaseModel):
    problems: List[ChemistryProblemSpec]


class ProblemAttemptApiResponse(ProblemAttemptResponse):
    pass
