"""
Service Layer for Latimer Reduction Potential Chains & Frost Diagrams:
- Computes N*E0 volt-equivalents anchored at elemental N = 0 (NE0 = 0)
- Evaluates pairwise non-adjacent half-cell E0 via Hess conservation of N*E0
- Detects thermodynamically unstable disproportionation intermediates (E_right > E_left)
"""
from typing import Dict, List

from services.chemistry.app.data.latimer_frost_data import LATIMER_SERIES_DATA
from services.chemistry.app.models.latimer_frost import (
    FrostDiagramResponse,
    FrostPoint,
    LatimerCouple,
    LatimerSeriesSummary,
    LatimerSpecies,
    PairwisePotentialRequest,
    PairwisePotentialResponse,
)

FARADAY_KJ_V = 96.48533212


class LatimerFrostService:
    """Computes Frost free-energy oxidation-state curves and non-adjacent redox couples."""

    def __init__(self) -> None:
        self._series: Dict[str, dict] = {s["id"]: s for s in LATIMER_SERIES_DATA}

    def list_series(self) -> List[LatimerSeriesSummary]:
        return [
            LatimerSeriesSummary(
                id=s["id"],
                element_symbol=s["element_symbol"],
                element_name=s["element_name"],
                ph_regime=s["ph_regime"],
                ph_value=s["ph_value"],
                species_count=len(s["species_chain"]),
            )
            for s in LATIMER_SERIES_DATA
        ]

    def build_frost_diagram(self, series_id: str) -> FrostDiagramResponse:
        raw = self._series.get(series_id)
        if raw is None:
            raise KeyError(f"Unknown Latimer series '{series_id}'.")

        species = [LatimerSpecies(**sp) for sp in raw["species_chain"]]
        couples = [LatimerCouple(**cp) for cp in raw["couples"]]

        # Sort ascending by oxidation state for Frost curve & adjacent slope indexing
        species_asc = sorted(species, key=lambda s: s.oxidation_state)
        couple_by_pair: Dict[tuple[float, float], float] = {
            (c.from_state, c.to_state): c.e0_volts for c in couples
        }

        ne0_by_state: Dict[float, float] = {}
        states_asc = [s.oxidation_state for s in species_asc]
        if 0.0 not in states_asc:
            raise ValueError(f"Series '{series_id}' must include elemental N=0 reference.")

        zero_idx = states_asc.index(0.0)
        ne0_by_state[0.0] = 0.0

        # Integrate forward toward higher oxidation states: NE0(high) = NE0(low) + dN * E0(high -> low)
        for i in range(zero_idx + 1, len(states_asc)):
            s_low = states_asc[i - 1]
            s_high = states_asc[i]
            e0 = couple_by_pair[(s_high, s_low)]
            ne0_by_state[s_high] = ne0_by_state[s_low] + (s_high - s_low) * e0

        # Integrate backward toward negative oxidation states: NE0(low) = NE0(high) - dN * E0(high -> low)
        for i in range(zero_idx - 1, -1, -1):
            s_low = states_asc[i]
            s_high = states_asc[i + 1]
            e0 = couple_by_pair[(s_high, s_low)]
            ne0_by_state[s_low] = ne0_by_state[s_high] - (s_high - s_low) * e0

        points: List[FrostPoint] = []
        disprop_species: List[str] = []
        for idx, sp in enumerate(species_asc):
            e_right_ox = (
                couple_by_pair[(states_asc[idx + 1], sp.oxidation_state)]
                if idx + 1 < len(states_asc)
                else None
            )
            e_left_red = (
                couple_by_pair[(sp.oxidation_state, states_asc[idx - 1])]
                if idx - 1 >= 0
                else None
            )
            # In a Latimer chain written high -> low: left is higher-ox reduction (e_right_ox),
            # right is further reduction (e_left_red). Disproportionates when E(species->reduced) > E(oxidized->species).
            disprop = False
            if e_right_ox is not None and e_left_red is not None and e_left_red > e_right_ox:
                disprop = True
                disprop_species.append(sp.formula)

            ne0_val = ne0_by_state[sp.oxidation_state]
            points.append(
                FrostPoint(
                    formula=sp.formula,
                    oxidation_state=sp.oxidation_state,
                    volt_equivalent_ne0=round(ne0_val, 3),
                    delta_g0_vs_element_kj=round(-ne0_val * FARADAY_KJ_V, 1),
                    disproportionates=disprop,
                    adjacent_e_left=e_right_ox,
                    adjacent_e_right=e_left_red,
                    color_hex=sp.color_hex,
                    notes=sp.notes,
                )
            )

        # Thermodynamic sink has the lowest volt-equivalent NE0 (lowest DeltaG0)
        sink_pt = min(points, key=lambda p: p.volt_equivalent_ne0)

        return FrostDiagramResponse(
            id=raw["id"],
            element_symbol=raw["element_symbol"],
            element_name=raw["element_name"],
            ph_regime=raw["ph_regime"],
            ph_value=raw["ph_value"],
            thermodynamic_sink_formula=sink_pt.formula,
            thermodynamic_sink_state=sink_pt.oxidation_state,
            disproportionation_prone=disprop_species,
            points=points,
            couples=couples,
        )

    def compute_pairwise_potential(self, req: PairwisePotentialRequest) -> PairwisePotentialResponse:
        diagram = self.build_frost_diagram(req.series_id)
        by_state = {p.oxidation_state: p for p in diagram.points}
        ox_pt = by_state.get(req.oxidized_state)
        red_pt = by_state.get(req.reduced_state)
        if ox_pt is None or red_pt is None:
            raise KeyError("Requested oxidation state does not exist in selected Latimer series.")
        if req.oxidized_state <= req.reduced_state:
            raise ValueError("Require oxidized_state > reduced_state.")

        n_elec = req.oxidized_state - req.reduced_state
        e0_pair = (ox_pt.volt_equivalent_ne0 - red_pt.volt_equivalent_ne0) / n_elec
        dg0 = -n_elec * FARADAY_KJ_V * e0_pair

        return PairwisePotentialResponse(
            series_id=req.series_id,
            oxidized_formula=ox_pt.formula,
            reduced_formula=red_pt.formula,
            electrons_n=n_elec,
            e0_volts=round(e0_pair, 3),
            delta_g0_kj_mol=round(dg0, 1),
        )
