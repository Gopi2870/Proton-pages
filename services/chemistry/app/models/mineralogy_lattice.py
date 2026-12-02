"""
Domain Models for Inorganic Mineralogy, Kapustinskii Lattice Energy, and Radius-Ratio Coordination.
"""
from typing import Optional
from pydantic import BaseModel


class MineralLatticeEntry(BaseModel):
    id: str
    name: str
    formula: str
    crystal_system: str
    mohs_hardness: float
    madelung_constant: Optional[float]
    coordination: str
    lattice_energy_exp_kj: Optional[float]
    ksp: Optional[float]
    uses: str


class ShannonIonSpec(BaseModel):
    id: str
    symbol: str
    kind: str
    charge: int
    radius_pm: float
    hydration_dh_kj: float


class LatticeEnergyRequest(BaseModel):
    cation_id: str = "sh-na"
    anion_id: str = "sh-cl"


class LatticeEnergyResponse(BaseModel):
    formula_unit: str
    cation: ShannonIonSpec
    anion: ShannonIonSpec
    stoich_m: int
    stoich_x: int
    interionic_distance_pm: float
    radius_ratio_rc_ra: float
    predicted_geometry: str
    kapustinskii_u_kj_mol: float
    hydration_sum_kj_mol: float
    estimated_enthalpy_solution_kj_mol: float
    dissolution_thermodynamics: str
