from pydantic import BaseModel, Field

class OrificeMeterRequest(BaseModel):
    pipe_diameter_mm: float = Field(100.0, gt=10, description="Upstream pipe inner diameter D (mm)")
    orifice_diameter_mm: float = Field(50.0, gt=2, description="Orifice bore diameter d (mm)")
    differential_pressure_kpa: float = Field(25.0, gt=0.1, description="Differential pressure dP (kPa)")
    fluid_density_kg_m3: float = Field(1000.0, gt=0.5, description="Fluid density rho (kg/m^3)")
    discharge_coeff: float = Field(0.61, gt=0.3, le=0.99, description="Discharge coefficient C_d")

class OrificeMeterResponse(BaseModel):
    beta_ratio: float
    volumetric_flow_m3_h: float
    mass_flow_kg_s: float
    orifice_velocity_m_s: float
    permanent_head_loss_kpa: float
