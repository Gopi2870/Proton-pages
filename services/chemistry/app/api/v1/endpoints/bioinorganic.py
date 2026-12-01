"""
FastAPI Endpoints for Bioinorganic Metalloenzymes, Cooperativity, and Enzyme Kinetics.
Mounted at /api/v1/chemistry/bioinorganic
"""
from typing import List
from fastapi import APIRouter

from services.chemistry.app.schemas.bioinorganic import (
    EnzymeKineticsRequest,
    EnzymeKineticsResponse,
    MetalloenzymeProfile,
    OxygenBindingRequest,
    OxygenBindingResponse,
)
from services.chemistry.app.services.bioinorganic_service import BioinorganicService

router = APIRouter(prefix="/bioinorganic", tags=["Bioinorganic Metalloenzymes & Cooperativity"])
service = BioinorganicService()


@router.get("/metalloenzymes", response_model=List[MetalloenzymeProfile])
def list_metalloenzymes():
    """List curated metalloenzyme active sites with metal cofactors, coordination geometry, and ligands."""
    return service.list_metalloenzymes()


@router.post("/oxygen-binding", response_model=OxygenBindingResponse)
def simulate_oxygen_binding(payload: OxygenBindingRequest):
    """Simulate cooperative hemoglobin vs. hyperbolic myoglobin O2 binding curves with Bohr/BPG shifts."""
    return service.simulate_oxygen_binding(payload)


@router.post("/enzyme-kinetics", response_model=EnzymeKineticsResponse)
def simulate_enzyme_kinetics(payload: EnzymeKineticsRequest):
    """Compute Michaelis-Menten velocity profiles under competitive, uncompetitive, or noncompetitive inhibition."""
    return service.simulate_enzyme_kinetics(payload)
