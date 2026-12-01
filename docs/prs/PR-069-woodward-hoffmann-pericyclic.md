# PR #22: Woodward-Hoffmann Frontier MO & Pericyclic Selection Analyzer (Rig #24)

## Problem Statement
Proton Pages lacked an orbital symmetry analyzer computing exact Hückel frontier molecular orbital coefficients and stereochemical selection rules across electrocyclizations, `[m+n]` cycloadditions, and `[i,j]`-sigmatropic rearrangements.

## Implementation Details
- **Backend Engine (`services/chemistry/app/`)**:
  - Created domain models (`models/pericyclic.py`), schemas (`schemas/pericyclic.py`), and `PericyclicService` (`services/pericyclic_service.py`) evaluating thermal vs. photochemical FMO phases, conrotatory/disrotatory selection, `[4s+2s]` vs `[2s+2s]`, and Cope/Claisen/[1,5]-H sigmatropic shifts.
  - Mounted FastAPI endpoints in `api/v1/endpoints/pericyclic.py` under `/api/v1/chemistry/pericyclic`.
- **Frontend Rig #24 (`src/`)**:
  - Built `src/types/pericyclic.ts`, `src/services/pericyclicService.ts`, and SVG p-orbital phase visualizer `src/components/chemistry/pericyclic/PericyclicWorkstation.tsx`, wired into `src/pages/VirtualLabPage.tsx`.

## Verification
- Backend unit & integration tests (`test_pericyclic.py`, `test_pericyclic_api.py`), frontend Vitest (`pericyclicService.test.ts`), `tsc`, `vite build`, and `pytest --cov=services/chemistry/app --cov-fail-under=80`
