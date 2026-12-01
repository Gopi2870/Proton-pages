# PR #20: Solid-State Band Structure, Fermi Level & Semiconductor Doping Engine (Rig #22)

## Problem Statement
Proton Pages lacked a materials chemistry simulator modeling temperature-dependent Varshni bandgaps, Boltzmann carrier equilibrium (`n * p = ni^2`), n/p-type dopant Fermi level shifts, optical cutoff wavelengths, and Brillouin-zone dispersion curves.

## Implementation Details
- **Backend Engine (`services/chemistry/app/`)**:
  - Added models (`models/solid_state.py`), schemas (`schemas/solid_state.py`), and `SolidStateService` (`services/solid_state_service.py`) spanning 11 semiconductors (`Si`, `Ge`, `GaAs`, `GaN`, `InP`, `CdTe`, `4H-SiC`, `TiO2 Anatase`, `ZnO`, `CH3NH3PbI3`, `Diamond`).
  - Mounted FastAPI endpoints in `api/v1/endpoints/solid_state.py` under `/api/v1/chemistry/solid-state`.
- **Frontend Rig #22 (`src/`)**:
  - Created `src/types/solidState.ts`, `src/services/solidStateService.ts`, and interactive SVG dispersion visualizer `src/components/chemistry/solid-state/SolidStateBandWorkstation.tsx`, wired into `src/pages/VirtualLabPage.tsx`.

## Verification
- Backend unit & integration tests (`test_solid_state.py`, `test_solid_state_api.py`), frontend Vitest (`solidStateService.test.ts`), `tsc`, `vite build`, and `pytest --cov=services/chemistry/app --cov-fail-under=80`
