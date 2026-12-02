"""
Polymer Molecular Weight Distributions & Flory-Huggins Thermodynamics Service.
"""
import math
from typing import List
from services.chemistry.app.data.polymer_flory_data import POLYMER_SYSTEMS
from services.chemistry.app.models.polymer_flory import (
    FloryCurvePoint,
    FloryHugginsRequest,
    FloryHugginsResponse,
    PolymerSystemSpec,
)


class PolymerFloryService:
    """Computes Flory-Huggins mixing free energy, spinodal curve, PDI, and intrinsic viscosity."""

    def __init__(self) -> None:
        self._systems = {item["id"]: PolymerSystemSpec(**item) for item in POLYMER_SYSTEMS}

    def list_systems(self) -> List[PolymerSystemSpec]:
        return list(self._systems.values())

    def analyze(self, req: FloryHugginsRequest) -> FloryHugginsResponse:
        if req.system_id not in self._systems:
            raise KeyError(f"Unknown polymer system_id: {req.system_id}")

        sys_spec = self._systems[req.system_id]
        n = float(req.degree_of_polymerization)
        phi = req.volume_fraction_polymer

        chi = sys_spec.chi_a + sys_spec.chi_b_k / req.temperature_k
        chi_crit = 0.5 * (1.0 + 1.0 / math.sqrt(n)) ** 2

        delta_g = (
            (1.0 - phi) * math.log(1.0 - phi)
            + (phi / n) * math.log(phi)
            + chi * phi * (1.0 - phi)
        )

        # Schulz-Zimm distribution: PDI = 1 + 1/z
        pdi = 1.0 + 1.0 / req.schultz_z
        mn = n * sys_spec.monomer_mass_g_mol
        mw = mn * pdi

        # Mark-Houwink intrinsic viscosity [eta] = K * Mw^a (mL/g)
        intrinsic_visc = sys_spec.mark_houwink_k * (mw ** sys_spec.mark_houwink_a)

        phase_curve: List[FloryCurvePoint] = []
        for idx in range(1, 20):
            p = idx * 0.05
            dg = (1.0 - p) * math.log(1.0 - p) + (p / n) * math.log(p) + chi * p * (1.0 - p)
            chi_sp = 0.5 * (1.0 / (1.0 - p) + 1.0 / (n * p))
            phase_curve.append(
                FloryCurvePoint(
                    phi=round(p, 2),
                    delta_g_mix_rt=round(dg, 5),
                    chi_spinodal=round(min(chi_sp, 5.0), 4),
                )
            )

        return FloryHugginsResponse(
            system=sys_spec,
            chi_parameter=round(chi, 4),
            chi_critical=round(chi_crit, 4),
            miscible=chi < chi_crit,
            delta_g_mix_rt=round(delta_g, 5),
            mn_g_mol=round(mn, 1),
            mw_g_mol=round(mw, 1),
            pdi=round(pdi, 3),
            intrinsic_viscosity_ml_g=round(intrinsic_visc, 2),
            phase_curve=phase_curve,
        )
