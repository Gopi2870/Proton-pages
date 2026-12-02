# PR #052 — Process Control & PID Loop Tuning Lab

## Summary
- **Backend (`services/chemistry`)**: Added `ProcessControlService` for FOPDT closed-loop PID simulation, IMC and Ziegler-Nichols tuning, actuator saturation, overshoot, settling time, IAE, and ITAE metrics.
- **API**: Exposed `POST /api/v1/chemistry/process-control/simulate` with Pydantic v2 validation.
- **Frontend**: Added `processControlService.ts` (with offline scientific fallback) and `ProcessControlWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
