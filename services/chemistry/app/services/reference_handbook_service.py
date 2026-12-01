"""
Service Layer for Quantitative Physical Chemistry Reference Tables & Galvanic Cell Pairing.
"""
import math
from typing import Dict, List, Optional

from services.chemistry.app.data.reference_handbook_data import (
    PKA_ENTRIES,
    REDOX_HALF_CELLS,
    SOLVENT_CONSTANTS,
    THERMOCHEM_TABLES,
)
from services.chemistry.app.models.reference_handbook import (
    PkaEntry,
    RedoxCellPairRequest,
    RedoxCellPairResponse,
    RedoxHalfCellEntry,
    SolventEntry,
    ThermochemEntry,
)

FARADAY_CONSTANT = 96485.33212


class ReferenceHandbookService:
    """Queries NIST/CRC-style pKa, Redox, Thermochemical, and Solvent Reference Tables."""

    def __init__(self) -> None:
        self._pka = [PkaEntry(**item) for item in PKA_ENTRIES]
        self._redox = [RedoxHalfCellEntry(**item) for item in REDOX_HALF_CELLS]
        self._redox_by_id: Dict[str, RedoxHalfCellEntry] = {r.id: r for r in self._redox}
        self._thermo = [ThermochemEntry(**item) for item in THERMOCHEM_TABLES]
        self._solvents = [SolventEntry(**item) for item in SOLVENT_CONSTANTS]

    def list_pka(self, search: Optional[str] = None) -> List[PkaEntry]:
        if not search:
            return list(self._pka)
        q = search.strip().lower()
        return [
            p for p in self._pka
            if q in p.name.lower() or q in p.acid_formula.lower() or q in p.category.lower()
        ]

    def list_redox(self, search: Optional[str] = None) -> List[RedoxHalfCellEntry]:
        if not search:
            return list(self._redox)
        q = search.strip().lower()
        return [r for r in self._redox if q in r.half_reaction.lower() or q in r.oxidant.lower()]

    def list_thermochem(self, search: Optional[str] = None) -> List[ThermochemEntry]:
        if not search:
            return list(self._thermo)
        q = search.strip().lower()
        return [t for t in self._thermo if q in t.name.lower() or q in t.formula.lower()]

    def list_solvents(self, search: Optional[str] = None) -> List[SolventEntry]:
        if not search:
            return list(self._solvents)
        q = search.strip().lower()
        return [s for s in self._solvents if q in s.name.lower() or q in s.formula.lower()]

    def compute_redox_cell(self, req: RedoxCellPairRequest) -> RedoxCellPairResponse:
        cathode = self._redox_by_id.get(req.cathode_id)
        if cathode is None:
            raise KeyError(f"Unknown cathode half-cell ID '{req.cathode_id}'.")
        anode = self._redox_by_id.get(req.anode_id)
        if anode is None:
            raise KeyError(f"Unknown anode half-cell ID '{req.anode_id}'.")

        n_lcm = math.lcm(cathode.electrons_n, anode.electrons_n)
        e0_cell = round(cathode.e0_volts - anode.e0_volts, 3)
        delta_g0_kj = round(-(n_lcm * FARADAY_CONSTANT * e0_cell) / 1000.0, 2)
        notation = f"{anode.reductant} | {anode.oxidant} || {cathode.oxidant} | {cathode.reductant}"

        return RedoxCellPairResponse(
            cathode=cathode,
            anode=anode,
            balanced_electrons_n=n_lcm,
            e0_cell_volts=e0_cell,
            delta_g0_kj_mol=delta_g0_kj,
            spontaneous=(e0_cell > 0.0),
            cell_notation=notation,
        )
