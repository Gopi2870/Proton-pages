"""
API response schemas for Polymer Flory-Huggins Thermodynamics.
"""
from typing import List
from pydantic import BaseModel
from services.chemistry.app.models.polymer_flory import (
    FloryHugginsResponse,
    PolymerSystemSpec,
)


class PolymerSystemsListResponse(BaseModel):
    systems: List[PolymerSystemSpec]


class FloryHugginsAnalyzeResponse(FloryHugginsResponse):
    pass
