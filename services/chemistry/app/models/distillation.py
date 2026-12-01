"""
Domain Models for Antoine Binary VLE & McCabe-Thiele Fractional Distillation Column Design.
"""
from typing import List
from pydantic import BaseModel, Field


class AntoineComponentSpec(BaseModel):
    id: str
    name: str
    formula: str
    mw: float
    bp_c: float
    antoine_a: float
    antoine_b: float
    antoine_c: float
    dh_vap_kj_mol: float


class BinaryColumnPreset(BaseModel):
    id: str
    name: str
    light_key_id: str
    heavy_key_id: str
    margules_a12: float
    margules_a21: float
    default_zf: float
    default_xd: float
    default_xw: float
    default_reflux_ratio: float


class DistillationDesignRequest(BaseModel):
    preset_id: str = "mix-benzene-toluene"
    pressure_mmhg: float = Field(760.0, ge=150.0, le=3000.0)
    z_feed: float = Field(0.45, ge=0.08, le=0.92)
    x_distillate: float = Field(0.94, ge=0.55, le=0.995)
    x_bottoms: float = Field(0.05, ge=0.005, le=0.45)
    q_feed: float = Field(1.0, ge=0.0, le=1.3)
    reflux_ratio: float = Field(2.4, ge=0.3, le=15.0)
    murphree_efficiency: float = Field(1.0, ge=0.4, le=1.0)


class VlePoint(BaseModel):
    x_liquid: float
    y_vapor: float
    temp_c: float
    alpha_relative: float


class McCabePoint(BaseModel):
    x: float
    y: float


class DistillationDesignResponse(BaseModel):
    preset_id: str
    mixture_name: str
    light_key_name: str
    heavy_key_name: str
    pressure_mmhg: float
    avg_relative_volatility: float
    r_min_pinch: float
    actual_reflux_ratio: float
    theoretical_stages: int
    actual_stages_murphree: int
    optimal_feed_stage: int
    distillate_fraction_d_over_f: float
    vle_curve: List[VlePoint]
    stage_staircase: List[McCabePoint]
    rectifying_line: List[McCabePoint]
    stripping_line: List[McCabePoint]
    q_intersection: McCabePoint
