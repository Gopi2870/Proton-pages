from pydantic import BaseModel, Field

class RefrigerationRequest(BaseModel):
    evaporator_temp_c: float = Field(-10.0, gt=-80, lt=30, description="Evaporator temperature T_L (C)")
    condenser_temp_c: float = Field(40.0, gt=0, lt=90, description="Condenser temperature T_H (C)")
    cooling_load_kw: float = Field(50.0, gt=0.5, description="Refrigeration cooling capacity Q_L (kW)")
    carnot_fraction: float = Field(0.62, gt=0.2, le=0.95, description="Actual COP / Carnot COP ratio")

class RefrigerationResponse(BaseModel):
    carnot_cop: float
    actual_cop: float
    compressor_power_kw: float
    condenser_heat_rejection_kw: float
    tons_of_refrigeration: float
