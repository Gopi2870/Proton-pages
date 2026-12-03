from pydantic import BaseModel, Field

class EspRequest(BaseModel):
    collection_area_m2: float = Field(1200.0, gt=10, description="Total collecting plate area A (m^2)")
    gas_flow_m3_s: float = Field(45.0, gt=0.5, description="Volumetric gas flow rate Q (m^3/s)")
    migration_velocity_m_s: float = Field(0.12, gt=0.01, description="Effective particle migration velocity w (m/s)")

class EspResponse(BaseModel):
    specific_collection_area_s_m: float
    collection_efficiency_pct: float
    outlet_penetration_pct: float
    deutsch_exponent: float
