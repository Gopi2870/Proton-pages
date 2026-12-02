# PR #051 — Membrane Separation & Gas Permeation / RO Lab

## Summary
- **Backend (`services/chemistry`)**: Added `MembraneSeparationService` for binary gas permeation (solution-diffusion selectivity, well-mixed stage-cut mass balance, membrane area) and reverse osmosis (van 't Hoff osmotic pressure, water flux, salt rejection).
- **API**: Exposed `POST /api/v1/chemistry/membrane-separation/simulate` with Pydantic v2 validation.
- **Frontend**: Added `membraneSeparationService.ts` (with offline scientific fallback) and `MembraneSeparationWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
