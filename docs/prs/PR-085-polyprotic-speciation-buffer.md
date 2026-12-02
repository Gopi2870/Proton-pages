# PR #38: Polyprotic Acid-Base Alpha Speciation & Van Slyke Buffer Capacity Lab (Rig #39)

## Overview
Adds exact polyprotic fractional species distribution curves ($\alpha_0 \dots \alpha_n$), amino acid zwitterion isoelectric points (`pI`), and Van Slyke buffer capacity $\beta(\text{pH})$ evaluation as Rig #39.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/polyprotic_speciation_data.py`: Stepwise $pK_a$ profiles for 8 biochemical & analytical buffers (`Phosphoric`, `Carbonic`, `Citric`, `Histidine`, `Glycine`, `Glutamic Acid`, `Lysine`, `Oxalic Acid`).
  - `services/polyprotic_speciation_service.py`: Exact polynomial $\alpha_j(\text{pH})$ speciation solver, numerical derivative Van Slyke buffer capacity $\beta(\text{pH})$, and neutral-zwitterion `pI` calculation.
  - `api/v1/endpoints/polyprotic_speciation.py`: Exposed `/api/v1/chemistry/polyprotic/{systems,analyze}`.
- **Frontend (`src/`)**:
  - `types/polyproticSpeciation.ts`, `services/polyproticSpeciationService.ts`, and `components/chemistry/equilibrium/PolyproticSpeciationWorkstation.tsx` mounted as Rig #39 in `VirtualLabPage.tsx`.

## Verification
- Backend tests (`test_polyprotic_speciation.py`, `test_polyprotic_speciation_api.py`), OpenAPI RBAC audit, Vitest (`polyproticSpeciationService.test.ts`), `tsc`, and `vite build`.
