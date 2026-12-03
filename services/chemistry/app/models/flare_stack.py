from pydantic import BaseModel, Field

class FlareStackRequest(BaseModel):
    gas_mass_flow_kg_s: float = Field(15.0, gt=0.1, description="Relief gas mass flow rate (kg/s)")
    gas_lhv_kj_kg: float = Field(46000.0, gt=5000, description="Lower heating value (kJ/kg)")
    radiant_fraction_f: float = Field(0.22, gt=0.05, le=0.5, description="Radiant heat fraction F")
    transmissivity_tau: float = Field(0.9, gt=0.3, le=1.0, description="Atmospheric transmissivity tau")
    distance_from_flame_m: float = Field(60.0, gt=5, description="Radial distance from flame center R (m)")

class FlareStackResponse(BaseModel):
    heat_release_mw: float
    heat_flux_kw_m2: float
    safe_for_continuous_work: bool
    api521_limit_kw_m2: float
