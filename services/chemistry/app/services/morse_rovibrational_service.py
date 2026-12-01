"""
Service Layer for Morse Oscillator Anharmonicity, Birge-Sponer Dissociation,
and Boltzmann-Weighted P-Branch / R-Branch Rovibrational IR Spectra.
"""
import math
from typing import Dict, List

from services.chemistry.app.data.morse_rovibrational_data import DIATOMIC_SPECTRA_DATA
from services.chemistry.app.models.morse_rovibrational import (
    DiatomicSpec,
    MorseRovibrationalRequest,
    MorseRovibrationalResponse,
    RovibLine,
    VibrationalLevel,
)

CM1_TO_KJ_MOL = 0.011962657
HC_OVER_KB_K_CM = 1.438776877


class MorseRovibrationalService:
    """Models quantum anharmonic vibrations and vibration-rotation IR line envelopes."""

    def __init__(self) -> None:
        self._molecules = [DiatomicSpec(**m) for m in DIATOMIC_SPECTRA_DATA]
        self._by_id: Dict[str, DiatomicSpec] = {m.id: m for m in self._molecules}

    def list_molecules(self) -> List[DiatomicSpec]:
        return list(self._molecules)

    @staticmethod
    def morse_energy_cm1(omega_e: float, omega_e_xe: float, v: int) -> float:
        n = v + 0.5
        return omega_e * n - omega_e_xe * (n ** 2)

    @staticmethod
    def morse_beta_inv_angstrom(mu_amu: float, omega_e_xe: float) -> float:
        # beta = sqrt((8 * pi^2 * c * mu * omega_e_xe) / h) -> simplified atomic units factor
        # Using standard spectroscopic relation: beta [A^-1] = 0.24356 * sqrt(mu_amu * omega_e_xe)
        return 0.24356 * math.sqrt(mu_amu * omega_e_xe)

    def simulate(self, req: MorseRovibrationalRequest) -> MorseRovibrationalResponse:
        mol = self._by_id.get(req.molecule_id)
        if mol is None:
            raise KeyError(f"Unknown diatomic molecule '{req.molecule_id}'.")

        g0 = self.morse_energy_cm1(mol.omega_e_cm1, mol.omega_e_xe_cm1, 0)
        g_upper = self.morse_energy_cm1(mol.omega_e_cm1, mol.omega_e_xe_cm1, req.v_upper)
        band_origin = g_upper - g0
        fundamental = self.morse_energy_cm1(mol.omega_e_cm1, mol.omega_e_xe_cm1, 1) - g0

        de_cm1 = (mol.omega_e_cm1 ** 2) / (4.0 * mol.omega_e_xe_cm1)
        d0_cm1 = de_cm1 - g0
        d0_kj = d0_cm1 * CM1_TO_KJ_MOL
        beta = self.morse_beta_inv_angstrom(mol.mu_amu, mol.omega_e_xe_cm1)

        levels: List[VibrationalLevel] = []
        for v in range(8):
            gv = self.morse_energy_cm1(mol.omega_e_cm1, mol.omega_e_xe_cm1, v)
            gv_next = self.morse_energy_cm1(mol.omega_e_cm1, mol.omega_e_xe_cm1, v + 1)
            levels.append(
                VibrationalLevel(
                    v=v,
                    energy_cm1=round(gv, 2),
                    delta_g_next_cm1=round(max(0.0, gv_next - gv), 2),
                )
            )

        b0 = mol.be_cm1 - 0.5 * mol.alpha_e_cm1
        bv = mol.be_cm1 - (req.v_upper + 0.5) * mol.alpha_e_cm1
        j_max_pop = max(
            0, round(math.sqrt((req.temperature_k) / (2.0 * HC_OVER_KB_K_CM * b0)) - 0.5)
        )

        # Compute P-branch (J -> J-1, J >= 1) and R-branch (J -> J+1, J >= 0) with Boltzmann weights
        raw_lines: List[dict] = []
        max_pop = 1e-12
        for j in range(1, req.j_max + 1):
            wn_p = band_origin + bv * (j - 1) * j - b0 * j * (j + 1)
            pop = (2 * j + 1) * math.exp((-HC_OVER_KB_K_CM * b0 * j * (j + 1)) / req.temperature_k)
            max_pop = max(max_pop, pop)
            raw_lines.append({"branch": "P", "label": f"P({j})", "j": j, "wn": wn_p, "pop": pop})

        for j in range(0, req.j_max + 1):
            wn_r = band_origin + bv * (j + 1) * (j + 2) - b0 * j * (j + 1)
            pop = (2 * j + 1) * math.exp((-HC_OVER_KB_K_CM * b0 * j * (j + 1)) / req.temperature_k)
            max_pop = max(max_pop, pop)
            raw_lines.append({"branch": "R", "label": f"R({j})", "j": j, "wn": wn_r, "pop": pop})

        raw_lines.sort(key=lambda r: r["wn"])
        lines = [
            RovibLine(
                branch=r["branch"],
                label=r["label"],
                j_lower=r["j"],
                wavenumber_cm1=round(r["wn"], 2),
                relative_intensity=round(r["pop"] / max_pop, 4),
            )
            for r in raw_lines
        ]

        return MorseRovibrationalResponse(
            molecule=mol,
            temperature_k=req.temperature_k,
            v_upper=req.v_upper,
            zero_point_energy_cm1=round(g0, 2),
            fundamental_nu0_cm1=round(fundamental, 2),
            overtone_transition_cm1=round(band_origin, 2),
            dissociation_de_cm1=round(de_cm1, 1),
            dissociation_d0_kj_mol=round(d0_kj, 2),
            morse_beta_inv_angstrom=round(beta, 4),
            j_most_populated=j_max_pop,
            vibrational_levels=levels,
            rovibrational_lines=lines,
        )
