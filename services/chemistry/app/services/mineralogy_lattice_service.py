"""
Service Layer for Mineralogy Atlas, Radius Ratio Geometry Rules,
Kapustinskii Lattice Energies, and Born-Haber Solution Enthalpies.
"""
import math
from typing import Dict, List, Optional

from services.chemistry.app.data.mineralogy_lattice_data import (
    MINERAL_LATTICES,
    SHANNON_IONS,
)
from services.chemistry.app.models.mineralogy_lattice import (
    LatticeEnergyRequest,
    LatticeEnergyResponse,
    MineralLatticeEntry,
    ShannonIonSpec,
)

KAPUSTINSKII_K_KJ_PM = 121400.0
KAPUSTINSKII_D_PM = 34.5


class MineralogyLatticeService:
    """Queries inorganic minerals and evaluates Kapustinskii & hydration thermodynamics."""

    def __init__(self) -> None:
        self._minerals = [MineralLatticeEntry(**m) for m in MINERAL_LATTICES]
        self._ions = [ShannonIonSpec(**i) for i in SHANNON_IONS]
        self._ion_map: Dict[str, ShannonIonSpec] = {i.id: i for i in self._ions}

    def list_minerals(self, search: Optional[str] = None) -> List[MineralLatticeEntry]:
        if not search:
            return list(self._minerals)
        q = search.strip().lower()
        return [
            m
            for m in self._minerals
            if q in m.name.lower() or q in m.formula.lower() or q in m.crystal_system.lower()
        ]

    def list_ions(self) -> List[ShannonIonSpec]:
        return list(self._ions)

    @staticmethod
    def _predict_coordination(ratio: float) -> str:
        if ratio < 0.225:
            return "Trigonal Planar (CN = 3)"
        if ratio < 0.414:
            return "Tetrahedral (CN = 4, ZnS-like)"
        if ratio < 0.732:
            return "Octahedral (CN = 6, NaCl/Rutile-like)"
        if ratio <= 1.0:
            return "Cubic (CN = 8, CsCl/CaF2-like)"
        return "Cuboctahedral (CN = 12)"

    def compute_lattice(self, req: LatticeEnergyRequest) -> LatticeEnergyResponse:
        cat = self._ion_map.get(req.cation_id)
        ani = self._ion_map.get(req.anion_id)
        if cat is None or cat.kind != "cation":
            raise KeyError(f"Invalid cation ID '{req.cation_id}'.")
        if ani is None or ani.kind != "anion":
            raise KeyError(f"Invalid anion ID '{req.anion_id}'.")

        z_c = abs(cat.charge)
        z_a = abs(ani.charge)
        g = math.gcd(z_c, z_a)
        m = z_a // g
        x = z_c // g
        nu = m + x

        r0_pm = cat.radius_pm + ani.radius_pm
        ratio = cat.radius_pm / ani.radius_pm

        # Exothermic lattice formation U < 0 (kJ/mol)
        u_kap = -(KAPUSTINSKII_K_KJ_PM * nu * z_c * z_a / r0_pm) * (
            1.0 - (KAPUSTINSKII_D_PM / r0_pm)
        )
        dh_hyd_total = m * cat.hydration_dh_kj + x * ani.hydration_dh_kj
        # Delta_H_soln = -U_lattice (endothermic breakup) + Delta_H_hyd (exothermic solvation)
        dh_soln = (-u_kap) + dh_hyd_total

        cat_base = cat.symbol.rstrip("+0123456789^")
        ani_base = ani.symbol.rstrip("-0123456789^")
        formula = f"{cat_base}{'' if m == 1 else m}{ani_base}{'' if x == 1 else x}"

        return LatticeEnergyResponse(
            formula_unit=formula,
            cation=cat,
            anion=ani,
            stoich_m=m,
            stoich_x=x,
            interionic_distance_pm=round(r0_pm, 1),
            radius_ratio_rc_ra=round(ratio, 3),
            predicted_geometry=self._predict_coordination(ratio),
            kapustinskii_u_kj_mol=round(u_kap, 1),
            hydration_sum_kj_mol=round(dh_hyd_total, 1),
            estimated_enthalpy_solution_kj_mol=round(dh_soln, 1),
            dissolution_thermodynamics="Exothermic (Favorable Enthalpy)"
            if dh_soln < 0
            else "Endothermic (Entropy-Driven or Sparingly Soluble)",
        )
