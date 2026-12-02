"""
API response schemas for X-Ray Powder Diffraction.
"""
from typing import List
from pydantic import BaseModel
from services.chemistry.app.models.xrd_diffraction import (
    XrdCrystalSpec,
    XrdSimulationResponse,
)


class XrdCrystalsListResponse(BaseModel):
    crystals: List[XrdCrystalSpec]


class XrdSimulateApiResponse(XrdSimulationResponse):
    pass
