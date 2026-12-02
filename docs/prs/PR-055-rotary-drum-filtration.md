# PR #055 — Rotary Drum Filtration & Cake Compressibility Lab

## Summary
- **Backend (`services/chemistry`)**: Added `RotaryFiltrationService` solving Ruth's constant-pressure filtration equation, compressible cake resistance ($\alpha = \alpha_0 (\Delta P/P_0)^s$), and rotary vacuum drum filtrate/cake production rates.
- **API**: Exposed `POST /api/v1/chemistry/rotary-filtration/simulate` with Pydantic v2 validation.
- **Frontend**: Added `rotaryFiltrationService.ts` (with offline scientific fallback) and `RotaryFiltrationWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
