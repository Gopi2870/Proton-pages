from typing import List
from pydantic import BaseModel, Field


class ThermalRunawayRequest(BaseModel):
    """Input parameters for Semenov Thermal Runaway & Reactor Safety Lab."""

    coolant_temp_c: float = Field(default=80.0, ge=0.0, le=300.0)
    activation_energy_kj_mol: float = Field(default=85.0, gt=10.0, le=300.0)
    heat_of_reaction_kj_mol: float = Field(default=120.0, gt=5.0, le=1000.0)
    pre_exp_factor_s_inv: float = Field(default=1.0e9, gt=1.0)
    reactant_conc_mol_m3: float = Field(default=2000.0, gt=10.0, le=20000.0)
    reactor_volume_m3: float = Field(default=2.0, gt=0.05, le=100.0)
    ua_w_k: float = Field(default=1800.0, gt=50.0, le=100000.0)
    fluid_cp_j_m3_k: float = Field(default=3.5e6, gt=1e5)


class SemenovCurvePoint(BaseModel):
    temp_c: float
    heat_gen_kw: float
    heat_rem_kw: float


class ThermalRunawayResponse(BaseModel):
    semenov_number_psi: float
    critical_semenov: float
    runaway_risk: bool
    adiabatic_temp_rise_c: float
    heat_gen_at_tc_kw: float
    curve: List[SemenovCurvePoint]
