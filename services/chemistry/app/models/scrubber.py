from pydantic import BaseModel, Field

class ScrubberRequest(BaseModel):
    throat_velocity_m_s: float = Field(65.0, gt=10, description="Venturi throat gas velocity v_t (m/s)")
    liquid_to_gas_ratio_l_m3: float = Field(1.2, gt=0.1, description="Liquid-to-gas ratio L/G (L/m^3)")
    particle_diameter_um: float = Field(1.5, gt=0.1, description="Particulate diameter d_p (um)")
    particle_density_kg_m3: float = Field(2200.0, gt=500, description="Particle density (kg/m^3)")
    gas_viscosity_pa_s: float = Field(1.8e-5, gt=1e-6, description="Gas dynamic viscosity (Pa*s)")

class ScrubberResponse(BaseModel):
    pressure_drop_kpa: float
    collection_efficiency: float
    outlet_penetration_pct: float
    sauter_droplet_um: float
