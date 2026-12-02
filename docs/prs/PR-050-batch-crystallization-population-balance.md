# PR #050 — Batch Crystallization & Population Balance Lab

## Summary
- **Backend (`services/chemistry`)**: Added `BatchCrystallizationService` solving moment-based Population Balance Equations ($\mu_0 \dots \mu_3$), nucleation/growth power-law kinetics, solubility $C^*(T)$, and cooling trajectories (`cubic`, `linear`, `natural`).
- **API**: Exposed `POST /api/v1/chemistry/batch-crystallization/simulate` with Pydantic v2 validation.
- **Frontend**: Added `batchCrystallizationService.ts` (with offline scientific fallback) and `BatchCrystallizationWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
