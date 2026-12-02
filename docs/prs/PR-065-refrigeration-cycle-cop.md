# PR #065 — Vapor-Compression Refrigeration & COP Lab

## Summary
- **Backend (`services/chemistry`)**: Added `RefrigerationCycleService` computing Carnot/actual COP, compressor power, condenser heat rejection, and Tons of Refrigeration (TR).
- **API**: Exposed `POST /api/v1/chemistry/refrigeration-cycle/simulate` with Pydantic v2 validation.
- **Frontend**: Added `refrigerationCycleService.ts` (with offline scientific fallback) and `RefrigerationCycleWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
