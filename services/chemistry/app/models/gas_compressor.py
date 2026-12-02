from typing import List
from pydantic import BaseModel, Field


class GasCompressorRequest(BaseModel):
    """Input parameters for Isentropic & Multistage Gas Compressor Lab."""

    suction_pressure_bar: float = Field(default=1.0, gt=0.1, le=200.0)
    discharge_pressure_bar: float = Field(default=12.0, gt=0.2, le=500.0)
    suction_temp_c: float = Field(default=25.0, ge=-50.0, le=300.0)
    heat_capacity_ratio_k: float = Field(default=1.4, gt=1.05, le=1.67)
    molar_flow_mol_s: float = Field(default=20.0, gt=0.1, le=5000.0)
    isentropic_efficiency: float = Field(default=0.78, gt=0.2, le=1.0)
    num_stages: int = Field(default=2, ge=1, le=6)


class CompressorStagePoint(BaseModel):
    stage: int
    inlet_p_bar: float
    outlet_p_bar: float
    outlet_temp_c: float
    stage_power_kw: float


class GasCompressorResponse(BaseModel):
    compression_ratio_total: float
    stage_ratio: float
    single_stage_power_kw: float
    multistage_power_kw: float
    power_savings_pct: float
    discharge_temp_c: float
    stages: List[CompressorStagePoint]
