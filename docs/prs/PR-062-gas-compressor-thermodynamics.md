# PR #062 — Isentropic & Multistage Gas Compressor Lab

## Summary
- **Backend (`services/chemistry`)**: Added `GasCompressorService` computing isentropic compression work, multistage intercooled power savings, and discharge temperature.
- **API**: Exposed `POST /api/v1/chemistry/gas-compressor/simulate` with Pydantic v2 validation.
- **Frontend**: Added `gasCompressorService.ts` (with offline scientific fallback) and `GasCompressorWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
