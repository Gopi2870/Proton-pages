"""
API Endpoints for DFT Functional & Basis Set Benchmark Engine.
"""
from fastapi import APIRouter, HTTPException
from services.chemistry.app.models.dft_benchmark import DftBenchmarkRequest
from services.chemistry.app.schemas.dft_benchmark import (
    BasisSetsListResponse,
    DftBenchmarkEvaluateResponse,
    DftFunctionalsListResponse,
)
from services.chemistry.app.services.dft_benchmark_service import DftBenchmarkService

router = APIRouter()
_service = DftBenchmarkService()


@router.get("/functionals", response_model=DftFunctionalsListResponse)
def list_dft_functionals() -> DftFunctionalsListResponse:
    return DftFunctionalsListResponse(functionals=_service.list_functionals())


@router.get("/basis-sets", response_model=BasisSetsListResponse)
def list_basis_sets() -> BasisSetsListResponse:
    return BasisSetsListResponse(basis_sets=_service.list_basis_sets())


@router.post("/evaluate", response_model=DftBenchmarkEvaluateResponse)
def evaluate_dft_benchmark(req: DftBenchmarkRequest) -> DftBenchmarkEvaluateResponse:
    try:
        res = _service.evaluate_benchmark(req)
        return DftBenchmarkEvaluateResponse(**res.model_dump())
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
