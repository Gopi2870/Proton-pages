"""
FastAPI Endpoints for Chemical Hazard, GHS/NFPA-704 Safety & Compatibility Auditing.
Mounted at /api/v1/chemistry/safety
"""
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query, status

from services.chemistry.app.schemas.chemical_safety import (
    CompatibilityGroup,
    ReagentSafetyProfile,
    SafetyCompatibilityRequest,
    SafetyCompatibilityResponse,
)
from services.chemistry.app.services.chemical_safety_service import ChemicalSafetyService

router = APIRouter(prefix="/safety", tags=["Chemical Hazard & GHS Safety Matrix"])
safety_service = ChemicalSafetyService()


@router.get("/reagents", response_model=List[ReagentSafetyProfile])
def list_safety_reagents(
    search: Optional[str] = Query(None, description="Search by name, formula, or CAS number"),
    compatibility_group: Optional[CompatibilityGroup] = Query(None, description="Filter by EPA reactivity group"),
    min_nfpa_health: Optional[int] = Query(None, ge=0, le=4, description="Minimum NFPA health rating"),
):
    """List curated chemical safety profiles with NFPA-704 diamonds, GHS pictograms, and storage cabinets."""
    return safety_service.list_reagents(
        search=search,
        compatibility_group=compatibility_group,
        min_nfpa_health=min_nfpa_health,
    )


@router.get("/reagents/{reagent_id}", response_model=ReagentSafetyProfile)
def get_safety_reagent(reagent_id: str):
    """Retrieve detailed SDS summary and NFPA-704 safety profile for a reagent."""
    profile = safety_service.get_reagent(reagent_id)
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Reagent safety profile '{reagent_id}' not found.",
        )
    return profile


@router.post("/compatibility-audit", response_model=SafetyCompatibilityResponse)
def audit_reagent_compatibility(payload: SafetyCompatibilityRequest):
    """Evaluate multi-reagent chemical incompatibility hazards, required PPE, ventilation, and storage segregation."""
    try:
        return safety_service.audit_compatibility(payload)
    except KeyError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
