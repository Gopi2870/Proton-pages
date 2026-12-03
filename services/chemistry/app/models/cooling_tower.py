from pydantic import BaseModel, Field

class CoolingTowerRequest(BaseModel):
    water_inlet_temp_c: float = Field(42.0, gt=15, lt=90, description="Hot water inlet temperature (C)")
    water_outlet_temp_c: float = Field(30.0, gt=10, lt=85, description="Cold water outlet temperature (C)")
    air_wet_bulb_temp_c: float = Field(24.0, gt=0, lt=50, description="Entering air wet-bulb temperature (C)")
    liquid_to_gas_ratio: float = Field(1.2, gt=0.2, lt=5.0, description="L/G mass flow ratio")

class CoolingTowerResponse(BaseModel):
    cooling_range_c: float
    approach_c: float
    merkel_ntu: float
    effectiveness: float
