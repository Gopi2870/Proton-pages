from typing import List, Literal
from pydantic import BaseModel, Field


class ProcessControlRequest(BaseModel):
    """Input parameters for FOPDT Process Control & PID Loop Tuning simulation."""

    tuning_rule: Literal["imc", "ziegler_nichols", "manual"] = Field(
        default="imc",
        description="PID tuning method",
    )
    process_gain_kp: float = Field(default=1.5, gt=0.05, le=20.0)
    time_constant_tau_s: float = Field(default=30.0, gt=1.0, le=500.0)
    dead_time_theta_s: float = Field(default=6.0, ge=0.0, le=120.0)
    setpoint_step: float = Field(default=10.0, gt=0.1, le=100.0)
    sim_duration_s: float = Field(default=180.0, gt=10.0, le=1200.0)
    manual_kc: float = Field(default=1.2, gt=0.0)
    manual_tau_i_s: float = Field(default=25.0, gt=0.1)
    manual_tau_d_s: float = Field(default=2.0, ge=0.0)


class ProcessControlTimePoint(BaseModel):
    time_s: float
    setpoint: float
    process_variable: float
    controller_output: float


class ProcessControlResponse(BaseModel):
    tuning_rule: str
    kc: float
    tau_i_s: float
    tau_d_s: float
    overshoot_pct: float
    settling_time_s: float
    iae: float
    itae: float
    trajectory: List[ProcessControlTimePoint]
