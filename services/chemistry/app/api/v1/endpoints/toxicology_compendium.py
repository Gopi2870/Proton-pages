"""
API Endpoints for Chemical Process Safety & Toxicology Compendium.
"""
from fastapi import APIRouter, HTTPException
from services.chemistry.app.models.toxicology_compendium import ExposureAssessmentRequest
from services.chemistry.app.schemas.toxicology_compendium import (
    ExposureAssessmentApiResponse,
    ToxicologySubstancesListResponse,
)
from services.chemistry.app.services.toxicology_compendium_service import ToxicologyCompendiumService

router = APIRouter()
_service = ToxicologyCompendiumService()


@router.get("/substances", response_model=ToxicologySubstancesListResponse)
def list_toxicology_substances() -> ToxicologySubstancesListResponse:
    return ToxicologySubstancesListResponse(substances=_service.list_substances())


@router.post("/assess", response_model=ExposureAssessmentApiResponse)
def assess_chemical_exposure(req: ExposureAssessmentRequest) -> ExposureAssessmentApiResponse:
    try:
        res = _service.assess_exposure(req)
        return ExposureAssessmentApiResponse(**res.model_dump())
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
