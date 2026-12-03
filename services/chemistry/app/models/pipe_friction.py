from pydantic import BaseModel, Field

class PipeFrictionRequest(BaseModel):
    pipe_diameter_mm: float = Field(100.0, gt=5, description="Pipe inner diameter D (mm)")
    pipe_length_m: float = Field(100.0, gt=1, description="Pipe length L (m)")
    roughness_mm: float = Field(0.045, ge=0, description="Absolute wall roughness epsilon (mm)")
    velocity_m_s: float = Field(2.0, gt=0.05, description="Mean fluid velocity v (m/s)")
    fluid_density_kg_m3: float = Field(1000.0, gt=0.5, description="Fluid density rho (kg/m^3)")
    fluid_viscosity_pa_s: float = Field(0.001, gt=1e-6, description="Dynamic viscosity mu (Pa*s)")

class PipeFrictionResponse(BaseModel):
    reynolds_number: float
    darcy_friction_factor: float
    pressure_drop_kpa: float
    head_loss_m: float
    flow_regime: str
