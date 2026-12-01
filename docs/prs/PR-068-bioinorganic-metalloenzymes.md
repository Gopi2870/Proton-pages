# PR #21: Bioinorganic Metalloenzymes, Hill Cooperativity & Reversible Enzyme Kinetics (Rig #23)

## Problem Statement
Proton Pages lacked bioinorganic chemistry modeling for metalloenzyme active sites, cooperative hemoglobin vs. monomeric myoglobin oxygen binding (Bohr pH and 2,3-BPG shifts), and competitive/uncompetitive/noncompetitive Michaelis-Menten inhibition.

## Implementation Details
- **Backend Bioinorganic Engine (`services/chemistry/app/`)**:
  - Created domain models (`models/bioinorganic.py`), schemas (`schemas/bioinorganic.py`), and `BioinorganicService` (`services/bioinorganic_service.py`) spanning 7 metalloenzyme active sites (`Hemoglobin`, `Myoglobin`, `Carbonic Anhydrase II`, `Cytochrome P450`, `Nitrogenase MoFe-cofactor`, `PSII OEC`, `Cu/Zn-SOD1`), Hill O2 cooperativity, and reversible inhibition equations.
  - Mounted FastAPI endpoints in `api/v1/endpoints/bioinorganic.py` under `/api/v1/chemistry/bioinorganic`.
- **Frontend Rig #23 (`src/`)**:
  - Created `src/types/bioinorganic.ts`, `src/services/bioinorganicService.ts`, and `src/components/chemistry/bioinorganic/BioinorganicWorkstation.tsx`, wired into `src/pages/VirtualLabPage.tsx`.

## Verification
- Backend unit & integration tests (`test_bioinorganic.py`, `test_bioinorganic_api.py`), frontend Vitest (`bioinorganicService.test.ts`), `tsc`, `vite build`, and `pytest --cov=services/chemistry/app --cov-fail-under=80`
