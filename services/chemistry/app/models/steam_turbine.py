from pydantic import BaseModel, Field

class SteamTurbineRequest(BaseModel):
    inlet_enthalpy_kj_kg: float = Field(3375.0, gt=2000, description="Inlet superheated steam enthalpy h1 (kJ/kg)")
    isentropic_exit_enthalpy_kj_kg: float = Field(2150.0, gt=1000, description="Isentropic exhaust enthalpy h2s (kJ/kg)")
    condensate_enthalpy_kj_kg: float = Field(191.8, gt=50, description="Condensate enthalpy h3 (kJ/kg)")
    steam_mass_flow_kg_s: float = Field(12.0, gt=0.1, description="Steam mass flow rate (kg/s)")
    isentropic_efficiency: float = Field(0.84, gt=0.3, le=1.0, description="Turbine isentropic efficiency")

class SteamTurbineResponse(BaseModel):
    actual_exit_enthalpy_kj_kg: float
    shaft_power_mw: float
    heat_added_mw: float
    rankine_thermal_efficiency: float
