from pydantic import BaseModel, Field

class ErgunRequest(BaseModel):
    bed_length_m: float = Field(2.5, gt=0, description="Packed bed length L (m)")
    particle_diameter_mm: float = Field(4.0, gt=0, description="Particle diameter d_p (mm)")
    void_fraction: float = Field(0.4, gt=0.1, lt=0.9, description="Bed voidage epsilon")
    superficial_velocity_m_s: float = Field(0.35, gt=0, description="Superficial fluid velocity v_0 (m/s)")
    fluid_density_kg_m3: float = Field(1.2, gt=0, description="Fluid density rho (kg/m^3)")
    fluid_viscosity_pa_s: float = Field(1.8e-5, gt=0, description="Fluid viscosity mu (Pa*s)")

class ErgunResponse(BaseModel):
    viscous_term_pa_m: float
    inertial_term_pa_m: float
    pressure_drop_pa: float
    particle_reynolds: float
    flow_regime: str
