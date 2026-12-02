# PR #053 — Fluidized Bed Hydrodynamics & U_mf Lab

## Summary
- **Backend (`services/chemistry`)**: Added `FluidizedBedService` computing Archimedes number, Wen-Yu minimum fluidization velocity ($U_{mf}$), terminal settling velocity ($U_t$), Richardson-Zaki bed expansion, and pressure-drop curve.
- **API**: Exposed `POST /api/v1/chemistry/fluidized-bed/simulate` with Pydantic v2 validation.
- **Frontend**: Added `fluidizedBedService.ts` (with offline scientific fallback) and `FluidizedBedWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
