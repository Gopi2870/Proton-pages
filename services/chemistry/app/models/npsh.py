from pydantic import BaseModel, Field

class NpshRequest(BaseModel):
    suction_pressure_kpa: float = Field(101.325, gt=10, description="Suction vessel surface pressure (kPa abs)")
    vapor_pressure_kpa: float = Field(7.38, gt=0.1, description="Liquid vapor pressure at pumping temp (kPa abs)")
    static_suction_head_m: float = Field(2.5, description="Static elevation head (+flooded, -lift) (m)")
    suction_friction_loss_m: float = Field(1.2, ge=0, description="Suction line friction loss (m)")
    fluid_density_kg_m3: float = Field(992.0, gt=100, description="Liquid density (kg/m^3)")
    npsh_required_m: float = Field(3.5, gt=0.1, description="Pump NPSHr from curve (m)")

class NpshResponse(BaseModel):
    npsh_available_m: float
    cavitation_margin_m: float
    is_cavitating: bool
    safety_ratio: float
