"""
API Endpoints for Heat Exchanger LMTD & epsilon-NTU Design.
"""
from fastapi import APIRouter, HTTPException
from services.chemistry.app.models.heat_exchanger import HeatExchangerRequest
from services.chemistry.app.schemas.heat_exchanger import HeatExchangerDesignApiResponse
from services.chemistry.app.services.heat_exchanger_service import HeatExchangerService

router = APIRouter()
_service = HeatExchangerService()


@router.post("/design", response_model=HeatExchangerDesignApiResponse)
def design_heat_exchanger(req: HeatExchangerRequest) -> HeatExchangerDesignApiResponse:
    try:
        res = _service.design(req)
        return HeatExchangerDesignApiResponse(**res.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
