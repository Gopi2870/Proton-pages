# PR #054 — Liquid-Liquid Extraction & Kremser Cascade Lab

## Summary
- **Backend (`services/chemistry`)**: Added `LiquidExtractionService` solving the counter-current Kremser-Souders-Brown equation, extraction factor ($E = mS/F$), solute recovery %, and stage-by-stage raffinate/extract profiles.
- **API**: Exposed `POST /api/v1/chemistry/liquid-extraction/simulate` with Pydantic v2 validation.
- **Frontend**: Added `liquidExtractionService.ts` (with offline scientific fallback) and `LiquidExtractionWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
