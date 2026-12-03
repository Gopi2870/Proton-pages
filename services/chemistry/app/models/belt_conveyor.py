from pydantic import BaseModel, Field

class BeltConveyorRequest(BaseModel):
    mass_flow_tph: float = Field(450.0, gt=0, description="Bulk solids mass flow rate (tonnes/h)")
    conveyor_length_m: float = Field(180.0, gt=5, description="Horizontal conveyor length L (m)")
    lift_height_m: float = Field(18.0, ge=0, description="Vertical lift height H (m)")
    belt_speed_m_s: float = Field(2.5, gt=0.2, description="Belt speed v (m/s)")
    friction_factor_f: float = Field(0.022, gt=0.005, lt=0.1, description="CEMA idler friction factor f")
    drive_efficiency: float = Field(0.92, gt=0.5, le=1.0, description="Drive & gearbox efficiency")

class BeltConveyorResponse(BaseModel):
    horizontal_power_kw: float
    lift_power_kw: float
    total_shaft_power_kw: float
    motor_power_kw: float
    effective_belt_tension_kn: float
