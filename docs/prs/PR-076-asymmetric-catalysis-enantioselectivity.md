# PR #29: Asymmetric Catalysis, Eyring ΔΔG‡ Enantioselectivity & Chiral HPLC (Rig #30)

## Overview
Adds a chiral transition-state selectivity, Kagan Non-Linear Effect (NLE), and simulated Chiral HPLC workstation as Rig #30.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/asymmetric_catalysis_data.py`: Curated Nobel-prize & organocatalytic benchmark systems (`Noyori BINAP`, `Sharpless DET`, `CBS Borane`, `Jacobsen Salen`, `MacMillan Imidazolidinone`, `List Proline`) with chiral stationary phases and Kagan ML2 NLE parameters.
  - `services/asymmetric_catalysis_service.py`: Boltzmann/Eyring transition-state enantiomeric excess (`%ee(T)`), positive/negative Kagan amplification curves, and resolved Gaussian dual-peak chiral HPLC chromatograms (`Rs`).
  - `api/v1/endpoints/asymmetric_catalysis.py`: Exposed `/api/v1/chemistry/asymmetric-catalysis/{catalysts,analyze}`.
- **Frontend (`src/`)**:
  - `types/asymmetricCatalysis.ts`, `services/asymmetricCatalysisService.ts`, and `components/chemistry/catalysis/AsymmetricCatalysisWorkstation.tsx` mounted as Rig #30 in `VirtualLabPage.tsx`.

## Verification
- Backend tests (`test_asymmetric_catalysis.py`, `test_asymmetric_catalysis_api.py`), OpenAPI RBAC audit, Vitest (`asymmetricCatalysisService.test.ts`), `tsc`, and `vite build`.
