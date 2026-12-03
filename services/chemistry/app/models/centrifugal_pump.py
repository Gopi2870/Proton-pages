from pydantic import BaseModel, Field

class CentrifugalPumpRequest(BaseModel):
    base_flow_m3_h: float = Field(120.0, gt=0, description="Rated flow rate Q1 (m^3/h)")
    base_head_m: float = Field(45.0, gt=0, description="Rated head H1 (m)")
    base_speed_rpm: float = Field(1450.0, gt=100, description="Rated speed N1 (rpm)")
    target_speed_rpm: float = Field(1750.0, gt=100, description="Target speed N2 (rpm)")
    fluid_density_kg_m3: float = Field(1000.0, gt=100, description="Fluid density rho (kg/m^3)")
    pump_efficiency: float = Field(0.78, gt=0.2, le=0.98, description="Hydraulic pump efficiency")

class CentrifugalPumpResponse(BaseModel):
    scaled_flow_m3_h: float
    scaled_head_m: float
    hydraulic_power_kw: float
    brake_power_kw: float
    speed_ratio: float
