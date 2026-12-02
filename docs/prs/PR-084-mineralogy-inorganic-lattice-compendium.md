# PR #37: Inorganic Mineralogy, Crystal Lattices & Kapustinskii Energetics (Rig #38)

## Overview
Adds a searchable inorganic mineral & crystal prototype reference atlas alongside a Shannon crystal-radii Kapustinskii lattice energy and solution enthalpy calculator as Rig #38.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/mineralogy_lattice_data.py`: 12 inorganic mineral & crystal prototypes (`Halite`, `Periclase`, `CsCl`, `Fluorite`, `Sphalerite`, `Rutile`, `Corundum`, `Calcite`, `Barite`, `Quartz`, `Perovskite`, `Galena`) with Madelung constants, space groups, Mohs hardness, and experimental lattice enthalpies, plus 15 Shannon ion crystal radii and hydration enthalpies.
  - `services/mineralogy_lattice_service.py`: Stoichiometric charge-balanced formula assembly, Pauling radius-ratio geometry classification, Kapustinskii lattice energy ($U_{\text{Kap}}$), and Born-Haber solution enthalpy estimates.
  - `api/v1/endpoints/mineralogy_lattice.py`: Exposed `/api/v1/chemistry/mineralogy/{minerals,ions,kapustinskii}`.
- **Frontend (`src/`)**:
  - `types/mineralogyLattice.ts`, `services/mineralogyLatticeService.ts`, and `components/chemistry/inorganic/MineralogyLatticeWorkstation.tsx` mounted as Rig #38 in `VirtualLabPage.tsx`.

## Verification
- Backend tests (`test_mineralogy_lattice.py`, `test_mineralogy_lattice_api.py`), OpenAPI RBAC audit, Vitest (`mineralogyLatticeService.test.ts`), `tsc`, and `vite build`.
