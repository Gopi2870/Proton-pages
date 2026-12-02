from pydantic import BaseModel, Field

class LeachingRequest(BaseModel):
    particle_radius_mm: float = Field(2.0, gt=0, description="Initial solid particle radius R (mm)")
    effective_diffusivity_m2_s: float = Field(1.5e-9, gt=0, description="Effective pore diffusivity D_e (m^2/s)")
    reactant_conc_mol_m3: float = Field(1000.0, gt=0, description="Bulk lixiviant concentration C_A (mol/m^3)")
    solid_density_mol_m3: float = Field(25000.0, gt=0, description="Molar density of leachable solid rho_B (mol/m^3)")
    stoich_coeff_b: float = Field(1.0, gt=0, description="Stoichiometric coefficient b")
    reaction_time_min: float = Field(30.0, gt=0, description="Leaching time (min)")

class LeachingResponse(BaseModel):
    tau_complete_min: float
    conversion_fraction: float
    unreacted_core_radius_mm: float
    ash_layer_thickness_mm: float
