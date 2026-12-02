"""
API response schemas for Chemical Process Safety & Toxicology Compendium.
"""
from typing import List
from pydantic import BaseModel
from services.chemistry.app.models.toxicology_compendium import (
    ExposureAssessmentResponse,
    ToxicologySubstanceSpec,
)


class ToxicologySubstancesListResponse(BaseModel):
    substances: List[ToxicologySubstanceSpec]


class ExposureAssessmentApiResponse(ExposureAssessmentResponse):
    pass
