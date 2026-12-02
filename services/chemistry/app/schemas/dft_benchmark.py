"""
API response schemas for DFT Functional & Basis Set Benchmark Engine.
"""
from typing import List
from pydantic import BaseModel
from services.chemistry.app.models.dft_benchmark import (
    BasisSetSpec,
    DftBenchmarkResponse,
    DftFunctionalSpec,
)


class DftFunctionalsListResponse(BaseModel):
    functionals: List[DftFunctionalSpec]


class BasisSetsListResponse(BaseModel):
    basis_sets: List[BasisSetSpec]


class DftBenchmarkEvaluateResponse(DftBenchmarkResponse):
    pass
