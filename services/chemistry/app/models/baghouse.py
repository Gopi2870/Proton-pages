from pydantic import BaseModel, Field

class BaghouseRequest(BaseModel):
    gas_flow_m3_min: float = Field(450.0, gt=5, description="Dust-laden gas flow rate Q (m^3/min)")
    filter_cloth_area_m2: float = Field(300.0, gt=5, description="Total active cloth area A (m^2)")
    dust_loading_g_m3: float = Field(12.0, gt=0.1, description="Inlet dust concentration C_i (g/m^3)")
    cycle_time_min: float = Field(20.0, gt=1, description="Pulse-jet cleaning cycle time (min)")
    specific_cake_resistance_k2: float = Field(45000.0, gt=100, description="Specific dust cake resistance K2 (Pa*m*min/g)")

class BaghouseResponse(BaseModel):
    air_to_cloth_ratio_m_min: float
    cake_areal_density_g_m2: float
    cake_pressure_drop_pa: float
    total_pressure_drop_pa: float
