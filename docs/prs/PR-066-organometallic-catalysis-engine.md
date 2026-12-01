# PR #19: Organometallic 18-Electron Complex Builder & Cross-Coupling Catalysis Engine (Rig #21)

## Problem Statement
Advanced inorganic and synthetic organic chemistry learners lacked an interactive engine for counting organometallic valence electrons (reconciling neutral vs. ionic counting methods), computing Tolman cone angle sterics, and simulating Pd/Rh cross-coupling and hydrogenation catalytic cycles.

## Implementation Details
- **Backend Organometallic Engine (`services/chemistry/app/`)**:
  - Created domain models (`models/organometallic.py`), schemas (`schemas/organometallic.py`), and `OrganometallicService` (`services/organometallic_service.py`) supporting 14 transition metals, 16 L/X/L2/Cp ligands, geometry predictions, Tolman crowding diagnostics, and Eyring-Polanyi catalytic cycle conversion profiles.
  - Mounted FastAPI endpoints in `api/v1/endpoints/organometallic.py` under `/api/v1/chemistry/organometallic`.
- **Frontend Rig #21 Workstation (`src/`)**:
  - Created `src/types/organometallic.ts`, `src/services/organometallicService.ts`, and `src/components/chemistry/organometallic/OrganometallicWorkstation.tsx`, wired into `src/pages/VirtualLabPage.tsx`.

## Verification
- Backend unit & integration tests: `services/chemistry/tests/unit/test_organometallic.py`, `services/chemistry/tests/integration/test_organometallic_api.py`
- Frontend Vitest suite (`src/services/organometallicService.test.ts`), `npx tsc --noEmit`, `npm run build`, and `pytest --cov=services/chemistry/app --cov-fail-under=80`
