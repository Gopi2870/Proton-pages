from pydantic import BaseModel, Field

class ControlValveRequest(BaseModel):
    flow_rate_m3_h: float = Field(40.0, gt=0, description="Required liquid flow rate Q (m^3/h)")
    pressure_drop_bar: float = Field(1.5, gt=0.05, description="Valve pressure drop dP (bar)")
    specific_gravity: float = Field(1.0, gt=0.3, description="Liquid specific gravity G_f")
    valve_opening_pct: float = Field(70.0, gt=1, le=100, description="Valve stem opening (%)")
    rangeability_r: float = Field(50.0, gt=5, description="Equal-percentage rangeability R")

class ControlValveResponse(BaseModel):
    required_cv_gpm: float
    required_kv_m3_h: float
    equal_pct_flow_fraction: float
    linear_flow_fraction: float
