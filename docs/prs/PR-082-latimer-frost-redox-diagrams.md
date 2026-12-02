# PR #35: Inorganic Latimer Reduction Chains & Frost Oxidation-State Diagrams (Rig #36)

## Overview
Adds a Latimer reduction potential & Frost diagram evaluator to Proton Pages Virtual Lab (Rig #36), detecting disproportionation-prone oxidation states and computing multi-electron non-adjacent reduction potentials.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/latimer_frost_data.py`: Acid (pH 0) and basic (pH 14) IUPAC Latimer reduction potential series for `Mn`, `Fe`, `Cr`, `Cu`, `O`, and `Cl`.
  - `services/latimer_frost_service.py`: Anchors elemental $N E^\circ = 0$, integrates oxidation states forward/backward, detects convex-peak disproportionation ($E_{\text{right}} > E_{\text{left}}$), identifies the thermodynamic sink, and solves pairwise non-adjacent $E^\circ$.
  - `api/v1/endpoints/latimer_frost.py`: Exposed `/api/v1/chemistry/latimer-frost/{series,series/{id},pairwise}`.
- **Frontend (`src/`)**:
  - `types/latimerFrost.ts`, `services/latimerFrostService.ts`, and `components/chemistry/inorganic/LatimerFrostWorkstation.tsx`.

## Verification
- Backend unit & integration tests (`test_latimer_frost.py`, `test_latimer_frost_api.py`), OpenAPI RBAC audit, Vitest (`latimerFrostService.test.ts`), `tsc`, and `vite build`.
