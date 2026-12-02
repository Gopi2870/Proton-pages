# PR #061 — Pipe Flow & Darcy-Weisbach Friction / Pump Head Lab

## Summary
- **Backend (`services/chemistry`)**: Added `PipeFlowService` computing Reynolds number, Haaland explicit Colebrook-White Darcy friction factor ($f$), Darcy-Weisbach pressure drop, head loss, and pump shaft power.
- **API**: Exposed `POST /api/v1/chemistry/pipe-flow/simulate` with Pydantic v2 validation.
- **Frontend**: Added `pipeFlowService.ts` (with offline scientific fallback) and `PipeFlowWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
