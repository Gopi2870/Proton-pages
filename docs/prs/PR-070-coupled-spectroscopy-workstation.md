# PR #23: Coupled 1H NMR + FTIR + EI-MS Unknowns Elucidation Lab (Rig #25)

## Problem Statement
Organic spectroscopy students needed an integrated multi-technique workbench uniting 400 MHz 1H NMR Pascal-split Lorentzian spectra, FTIR transmittance bands, EI-MS fragmentation/isotope clusters, and Degree of Unsaturation (DBE) verification on blind unknowns.

## Implementation Details
- **Backend Engine (`services/chemistry/app/`)**:
  - Added models (`models/coupled_spectroscopy.py`), schemas (`schemas/coupled_spectroscopy.py`), and `CoupledSpectroscopyService` (`services/coupled_spectroscopy_service.py`) synthesizing synchronized NMR/IR curves, grading structure choices without answer leakage, and validating Nitrogen Rule / DBE formulas.
  - Mounted FastAPI endpoints in `api/v1/endpoints/coupled_spectroscopy.py` under `/api/v1/chemistry/elucidation`.
- **Frontend Rig #25 (`src/`)**:
  - Built `src/types/coupledSpectroscopy.ts`, `src/services/coupledSpectroscopyService.ts`, and `src/components/chemistry/spectroscopy/CoupledSpectroscopyWorkstation.tsx`, wired into `src/pages/VirtualLabPage.tsx`.

## Verification
- Backend unit & integration tests (`test_coupled_spectroscopy.py`, `test_coupled_spectroscopy_api.py`), frontend Vitest (`coupledSpectroscopyService.test.ts`), `tsc`, `vite build`, and `pytest --cov=services/chemistry/app --cov-fail-under=80`
