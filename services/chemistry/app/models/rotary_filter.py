from pydantic import BaseModel, Field

class RotaryFilterRequest(BaseModel):
    pressure_drop_kpa: float = Field(65.0, gt=0, description="Vacuum pressure drop (kPa)")
    drum_area_m2: float = Field(12.0, gt=0, description="Total drum filter area (m^2)")
    submergence_fraction: float = Field(0.35, gt=0.05, le=0.6, description="Submerged drum fraction f")
    cycle_time_s: float = Field(120.0, gt=5, description="Drum rotation cycle time (s)")
    slurry_conc_kg_m3: float = Field(45.0, gt=0, description="Dry solids per unit filtrate volume c (kg/m^3)")
    cake_resistance_m_kg: float = Field(2.0e10, gt=0, description="Specific cake resistance alpha (m/kg)")
    viscosity_pa_s: float = Field(0.001, gt=0, description="Filtrate viscosity (Pa*s)")

class RotaryFilterResponse(BaseModel):
    filtrate_volume_per_cycle_m3: float
    filtrate_flow_rate_m3_h: float
    cake_production_kg_h: float
    cake_thickness_mm: float
