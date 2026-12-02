# PR #070 — Adiabatic Flame Temperature & Combustion Stoichiometry Lab

## Summary
- **Backend (`services/chemistry`)**: Added `CombustionFlameService` computing stoichiometric/actual AFR, excess air %, adiabatic flame temperature ($T_{ad}$), and flue gas composition.
- **API**: Exposed `POST /api/v1/chemistry/combustion-flame/simulate` with Pydantic v2 validation.
- **Frontend**: Added `combustionFlameService.ts` (with offline scientific fallback) and `CombustionFlameWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
