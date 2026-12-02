# PR #056 — Cyclone Separator & Lapple Grade Efficiency Lab

## Summary
- **Backend (`services/chemistry`)**: Added `CycloneSeparatorService` computing Lapple cut diameter ($d_{50}$), grade efficiency curve $\eta(d_p)$, and Shepherd-Lapple pressure drop ($\Delta P$).
- **API**: Exposed `POST /api/v1/chemistry/cyclone-separator/simulate` with Pydantic v2 validation.
- **Frontend**: Added `cycloneSeparatorService.ts` (with offline scientific fallback) and `CycloneSeparatorWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
