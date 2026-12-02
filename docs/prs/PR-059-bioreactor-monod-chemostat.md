# PR #059 — Chemostat Bioreactor & Monod Kinetics Lab

## Summary
- **Backend (`services/chemistry`)**: Added `BioreactorMonodService` computing Monod steady-state biomass/substrate, critical washout dilution rate ($D_{crit}$), optimal productivity dilution rate ($D_{opt}$), and chemostat operating curves.
- **API**: Exposed `POST /api/v1/chemistry/bioreactor-monod/simulate` with Pydantic v2 validation.
- **Frontend**: Added `bioreactorMonodService.ts` (with offline scientific fallback) and `BioreactorMonodWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
