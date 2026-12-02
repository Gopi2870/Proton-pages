"""
API Endpoints for Multi-Domain Chemistry Problem & Solution Bank.
"""
from typing import Optional
from fastapi import APIRouter, HTTPException, Query
from services.chemistry.app.models.problem_bank import ProblemAttemptRequest
from services.chemistry.app.schemas.problem_bank import (
    ChemistryProblemsListResponse,
    ProblemAttemptApiResponse,
)
from services.chemistry.app.services.problem_bank_service import ProblemBankService

router = APIRouter()
_service = ProblemBankService()


@router.get("/problems", response_model=ChemistryProblemsListResponse)
def list_chemistry_problems(
    domain: Optional[str] = Query(default=None, description="Optional domain filter")
) -> ChemistryProblemsListResponse:
    return ChemistryProblemsListResponse(problems=_service.list_problems(domain=domain))


@router.post("/grade", response_model=ProblemAttemptApiResponse)
def grade_chemistry_problem(req: ProblemAttemptRequest) -> ProblemAttemptApiResponse:
    try:
        res = _service.grade_attempt(req)
        return ProblemAttemptApiResponse(**res.model_dump())
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
