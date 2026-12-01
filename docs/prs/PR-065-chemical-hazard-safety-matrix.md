# PR #18: Chemical Hazard Classification, NFPA-704 & GHS Reagent Compatibility Matrix (Rig #20)

## Problem Statement
Proton Pages lacked an interactive chemical safety compatibility auditor capable of warning students about dangerous laboratory mixing combinations (e.g., hypochlorite + acid, cyanide salts + acid, alkali metals + protic media, oxidizers + flammable solvents) and mapping NFPA-704 / GHS hazard ratings to PPE and storage cabinets.

## Implementation Details
- **Backend Safety Engine (`services/chemistry/app/`)**:
  - Added domain models in `models/chemical_safety.py`, Pydantic schema re-exports in `schemas/chemical_safety.py`, and 24 curated hazardous laboratory reagent profiles + pairwise incompatibility evaluator in `services/chemical_safety_service.py`.
  - Mounted FastAPI endpoints in `api/v1/endpoints/chemical_safety.py` under `/api/v1/chemistry/safety`: `GET /reagents`, `GET /reagents/{reagent_id}`, and `POST /compatibility-audit`.
- **Frontend Rig #20 Workstation (`src/`)**:
  - Built `src/types/chemicalSafety.ts`, `src/services/chemicalSafetyService.ts`, and `src/components/chemistry/safety/ChemicalSafetyWorkstation.tsx` featuring an SVG NFPA-704 diamond, scenario presets, PPE/ventilation checklists, and segregated storage plans.
  - Wired into `src/pages/VirtualLabPage.tsx` as Rig #20.

## Verification
- Backend unit & integration tests: `services/chemistry/tests/unit/test_chemical_safety.py`, `services/chemistry/tests/integration/test_chemical_safety_api.py`
- Frontend Vitest suite: `src/services/chemicalSafetyService.test.ts`, `npx tsc --noEmit`, `npm run build`, and `pytest --cov=services/chemistry/app --cov-fail-under=80`
