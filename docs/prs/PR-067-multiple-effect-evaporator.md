# PR #067 — Multiple-Effect Evaporator & BPE Lab

## Summary
- **Backend (`services/chemistry`)**: Added `EvaporatorDesignService` computing steam economy, evaporation capacity, steam consumption, and heat-transfer area per effect.
- **API**: Exposed `POST /api/v1/chemistry/evaporator-design/simulate` with Pydantic v2 validation.
- **Frontend**: Added `evaporatorDesignService.ts` (with offline scientific fallback) and `EvaporatorDesignWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
