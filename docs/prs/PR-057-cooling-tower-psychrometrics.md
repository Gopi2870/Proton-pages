# PR #057 — Cooling Tower Psychrometrics & Merkel NTU Lab

## Summary
- **Backend (`services/chemistry`)**: Added `CoolingTowerService` computing Magnus-Tetens saturation enthalpy, cooling range/approach, Merkel integral ($KaV/L$), and evaporative makeup loss.
- **API**: Exposed `POST /api/v1/chemistry/cooling-tower/simulate` with Pydantic v2 validation.
- **Frontend**: Added `coolingTowerService.ts` (with offline scientific fallback) and `CoolingTowerWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
