from pydantic import BaseModel, Field

class MsmprRequest(BaseModel):
    growth_rate_um_min: float = Field(2.5, gt=0, description="Linear crystal growth rate G (um/min)")
    residence_time_min: float = Field(45.0, gt=0, description="Mean residence time tau (min)")
    nucleation_rate_num_m3_min: float = Field(1.0e8, gt=0, description="Nucleation rate B0 (#/(m^3*min))")
    crystal_density_kg_m3: float = Field(1770.0, gt=0, description="Crystal solid density rho_c (kg/m^3)")
    shape_factor_kv: float = Field(0.5236, gt=0.05, le=1.0, description="Volumetric shape factor k_v")

class MsmprResponse(BaseModel):
    dominant_crystal_size_um: float
    mean_crystal_size_um: float
    magma_density_kg_m3: float
    nuclei_density_n0_num_m4: float
