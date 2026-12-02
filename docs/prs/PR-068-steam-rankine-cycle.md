# PR #068 — Steam Rankine Cycle & Boiler / Turbine Efficiency Lab

## Summary
- **Backend (`services/chemistry`)**: Added `RankineCycleService` computing boiler heat duty, turbine/pump work, thermal efficiency ($\eta_{th}$), back-work ratio, and specific steam consumption.
- **API**: Exposed `POST /api/v1/chemistry/rankine-cycle/simulate` with Pydantic v2 validation.
- **Frontend**: Added `rankineCycleService.ts` (with offline scientific fallback) and `RankineCycleWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
