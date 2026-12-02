from typing import List
from pydantic import BaseModel, Field


class BioreactorMonodRequest(BaseModel):
    """Input parameters for Chemostat Bioreactor & Monod Kinetics."""

    mu_max_h_inv: float = Field(default=0.45, gt=0.01, le=5.0)
    ks_g_l: float = Field(default=0.15, gt=0.001, le=20.0)
    yield_yxs: float = Field(default=0.48, gt=0.05, le=1.0)
    feed_substrate_s0_g_l: float = Field(default=20.0, gt=0.5, le=200.0)
    dilution_rate_h_inv: float = Field(default=0.25, gt=0.005, le=5.0)


class ChemostatCurvePoint(BaseModel):
    dilution_rate: float
    biomass_x_g_l: float
    substrate_s_g_l: float
    productivity_g_l_h: float


class BioreactorMonodResponse(BaseModel):
    d_critical_h_inv: float
    d_optimal_h_inv: float
    washout: bool
    steady_substrate_g_l: float
    steady_biomass_g_l: float
    biomass_productivity_g_l_h: float
    curve: List[ChemostatCurvePoint]
