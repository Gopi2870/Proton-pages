# PR #34: Green Chemistry Sustainability Metrics, E-Factor & CHEM21 Solvent Selector (Rig #35)

## Overview
Adds a green process mass intensity, Sheldon E-Factor, Trost Atom Economy, and CHEM21 solvent substitution workstation as Rig #35.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/green_chemistry_data.py`: 17 CHEM21/ACS-GCI solvent safety/health/environment hazard scores and 3 process synthesis benchmarks (`Sildenafil Commercial`, `Discovery Med-Chem DCM`, `Ibuprofen BHC`).
  - `services/green_chemistry_service.py`: Computes net & unrecovered Sheldon E-Factors, Process Mass Intensity (`PMI`), Reaction Mass Efficiency (`RME`), Atom Economy, and automated greener solvent replacement guidance.
  - `api/v1/endpoints/green_chemistry.py`: Exposed `/api/v1/chemistry/green-chemistry/{solvents,benchmarks,evaluate}`.
- **Frontend (`src/`)**:
  - `types/greenChemistry.ts`, `services/greenChemistryService.ts`, and `components/chemistry/green/GreenChemistryWorkstation.tsx` mounted as Rig #35 in `VirtualLabPage.tsx`.

## Verification
- Backend tests (`test_green_chemistry.py`, `test_green_chemistry_api.py`), OpenAPI RBAC audit, Vitest (`greenChemistryService.test.ts`), `tsc`, and `vite build`.
