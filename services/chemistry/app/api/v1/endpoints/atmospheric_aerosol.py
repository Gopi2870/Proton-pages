"""FastAPI endpoints for Atmospheric Chemistry & Aerosol Microphysics (PR #059)."""

from fastapi import APIRouter, HTTPException, status
from app.schemas.atmospheric_aerosol import (
    AtmosphericCatalogResponse,
    CoagulationNucleationRequest,
    CoagulationNucleationResponse,
    GasParticlePartitioningRequest,
    GasParticlePartitioningResponse,
    SizeDistributionRequest,
    SizeDistributionResponse,
)
from app.services.atmospheric_aerosol_service import AtmosphericAerosolEngine

router = APIRouter(
    prefix="/atmospheric-aerosol",
    tags=["Atmospheric Chemistry & Aerosol Microphysics"],
)


@router.get("/catalog", response_model=AtmosphericCatalogResponse)
async def get_atmospheric_catalog():
    """Return curated atmospheric aerosol regimes and multimodal lognormal baseline parameters."""
    return AtmosphericAerosolEngine.get_catalog()


@router.post("/size-distribution", response_model=SizeDistributionResponse)
async def simulate_size_distribution(request: SizeDistributionRequest):
    """Compute multimodal lognormal aerosol spectra, PM1/PM2.5/PM10 mass, and optical extinction."""
    try:
        return AtmosphericAerosolEngine.compute_size_distribution(request)
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Aerosol size distribution computation failed: {str(e)}",
        )


@router.post("/coagulation-nucleation", response_model=CoagulationNucleationResponse)
async def simulate_coagulation_and_nucleation(request: CoagulationNucleationRequest):
    """Simulate ternary H2SO4-NH3-H2O nucleation and Fuchs-Sutugin modal Brownian coagulation."""
    try:
        return AtmosphericAerosolEngine.simulate_coagulation_and_nucleation(request)
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Coagulation/nucleation simulation failed: {str(e)}",
        )


@router.post("/gas-particle-partitioning", response_model=GasParticlePartitioningResponse)
async def solve_gas_particle_partitioning(request: GasParticlePartitioningRequest):
    """Solve sulfate-nitrate-ammonium inorganic thermodynamic equilibrium and kappa-Kohler hydration."""
    try:
        return AtmosphericAerosolEngine.solve_gas_particle_partitioning(request)
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Gas-particle partitioning failed: {str(e)}",
        )
