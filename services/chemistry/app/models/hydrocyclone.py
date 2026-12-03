from pydantic import BaseModel, Field

class HydrocycloneRequest(BaseModel):
    cyclone_diameter_m: float = Field(0.25, gt=0.05, description="Hydrocyclone diameter D_c (m)")
    inlet_pressure_kpa: float = Field(140.0, gt=10, description="Feed inlet pressure drop (kPa)")
    feed_solids_vol_pct: float = Field(12.0, gt=0.5, lt=50.0, description="Feed volumetric solids concentration (%)")
    particle_density_kg_m3: float = Field(2650.0, gt=1000, description="Solid particle density rho_s (kg/m^3)")
    liquid_density_kg_m3: float = Field(1000.0, gt=500, description="Liquid density rho_l (kg/m^3)")
    particle_diameter_um: float = Field(35.0, gt=1, description="Target particle diameter d (um)")

class HydrocycloneResponse(BaseModel):
    cut_size_d50c_um: float
    underflow_partition_efficiency: float
    volumetric_throughput_m3_h: float
    sharpness_parameter_m: float
