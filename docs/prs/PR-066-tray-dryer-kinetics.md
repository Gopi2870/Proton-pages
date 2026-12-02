# PR #066 — Tray Dryer & Constant/Falling-Rate Kinetics Lab

## Summary
- **Backend (`services/chemistry`)**: Added `TrayDryerService` computing constant-rate and falling-rate drying times, moisture-time curves, and total water removed.
- **API**: Exposed `POST /api/v1/chemistry/tray-dryer/simulate` with Pydantic v2 validation.
- **Frontend**: Added `trayDryerService.ts` (with offline scientific fallback) and `TrayDryerWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
