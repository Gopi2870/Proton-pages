from pydantic import BaseModel, Field

class BoilerRequest(BaseModel):
    steam_flow_tph: float = Field(25.0, gt=0.5, description="Steam generation rate (tonnes/h)")
    steam_enthalpy_kj_kg: float = Field(2790.0, gt=2000, description="Steam enthalpy h_g (kJ/kg)")
    feedwater_enthalpy_kj_kg: float = Field(419.0, gt=50, description="Feedwater enthalpy h_f (kJ/kg)")
    fuel_flow_kg_h: float = Field(1950.0, gt=10, description="Fuel firing rate (kg/h)")
    fuel_hhv_kj_kg: float = Field(42000.0, gt=5000, description="Fuel higher heating value (kJ/kg)")

class BoilerResponse(BaseModel):
    thermal_efficiency_pct: float
    heat_output_mw: float
    fuel_heat_input_mw: float
    evaporation_ratio: float
    total_heat_loss_pct: float
