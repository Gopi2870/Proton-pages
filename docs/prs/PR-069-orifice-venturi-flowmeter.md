# PR #069 — Orifice & Venturi Differential Pressure Flowmeter Lab

## Summary
- **Backend (`services/chemistry`)**: Added `FlowMeterService` computing orifice/venturi discharge coefficient ($C_d$), beta ratio ($\beta$), volumetric flow rate, and permanent pressure loss.
- **API**: Exposed `POST /api/v1/chemistry/flow-meter/simulate` with Pydantic v2 validation.
- **Frontend**: Added `flowMeterService.ts` (with offline scientific fallback) and `FlowMeterWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
