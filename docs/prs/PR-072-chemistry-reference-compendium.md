# PR #25: Quantitative Chemistry Reference Compendium & Galvanic Cell Pairer (Rig #26)

## Overview
Adds a searchable quantitative physical chemistry handbook and interactive electrochemical cell pairer inside Proton Pages (`Rig #26`).

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/reference_handbook_data.py`: Curated aqueous `pKa` values (33 entries across strong acids, physiological buffers, carbonyl C-H, and superbases), 298.15 K standard reduction half-cells vs. SHE (22 half-reactions), thermochemical formation tables (`ΔHf°`, `ΔGf°`, `S°`, `Cp`), and deuterated NMR/HPLC solvent properties.
  - `models/reference_handbook.py`, `schemas/reference_handbook.py`, `services/reference_handbook_service.py`: Search filtering and LCM balanced galvanic cell calculation (`E°cell = E°cathode - E°anode`, `ΔG° = -nFE°cell`, IUPAC cell notation).
  - `api/v1/endpoints/reference_handbook.py`: Exposed `/api/v1/chemistry/handbook/{pka,redox,thermochem,solvents,redox-pair}`.
- **Frontend (`src/`)**:
  - `types/referenceHandbook.ts`, `services/referenceHandbookService.ts`, and `components/chemistry/reference/ReferenceHandbookWorkstation.tsx` mounted as Rig #26 in `VirtualLabPage.tsx`.

## Verification
- Backend unit + integration tests (`test_reference_handbook.py`, `test_reference_handbook_api.py`).
- Frontend unit tests (`referenceHandbookService.test.ts`), `tsc --noEmit`, `vite build`, and OpenAPI security audit.
