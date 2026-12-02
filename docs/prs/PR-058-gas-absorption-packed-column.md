# PR #058 — Gas Absorption & Stripping Packed Column Lab

## Summary
- **Backend (`services/chemistry`)**: Added `GasAbsorptionService` computing absorption factor ($A = L/mG$), Colburn analytical $N_{OG}$, packing height $Z = H_{OG} \cdot N_{OG}$, and axial mole-fraction profiles.
- **API**: Exposed `POST /api/v1/chemistry/gas-absorption/simulate` with Pydantic v2 validation.
- **Frontend**: Added `gasAbsorptionService.ts` (with offline scientific fallback) and `GasAbsorptionWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
