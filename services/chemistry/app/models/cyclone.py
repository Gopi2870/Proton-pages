from pydantic import BaseModel, Field

class CycloneRequest(BaseModel):
    inlet_velocity_m_s: float = Field(18.0, gt=0, description="Gas inlet velocity v_i (m/s)")
    inlet_width_m: float = Field(0.15, gt=0, description="Cyclone inlet width W (m)")
    effective_turns: float = Field(5.0, gt=0.5, description="Effective spiral turns N_e")
    particle_density_kg_m3: float = Field(2500.0, gt=0, description="Particle density rho_p (kg/m^3)")
    gas_density_kg_m3: float = Field(1.2, gt=0, description="Gas density rho_g (kg/m^3)")
    gas_viscosity_pa_s: float = Field(1.8e-5, gt=0, description="Gas viscosity mu (Pa*s)")
    particle_diameter_um: float = Field(8.0, gt=0, description="Target particle diameter d_p (um)")

class CycloneResponse(BaseModel):
    cut_size_d50_um: float
    collection_efficiency: float
    pressure_drop_pa: float
