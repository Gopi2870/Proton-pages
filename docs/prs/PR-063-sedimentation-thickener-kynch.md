# PR #063 — Gravity Sedimentation & Thickener Design Lab

## Summary
- **Backend (`services/chemistry`)**: Added `SedimentationService` computing hindered settling velocity, Coe-Clevenger limiting solid flux, thickener cross-sectional area, and diameter.
- **API**: Exposed `POST /api/v1/chemistry/sedimentation/simulate` with Pydantic v2 validation.
- **Frontend**: Added `sedimentationService.ts` (with offline scientific fallback) and `SedimentationWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
