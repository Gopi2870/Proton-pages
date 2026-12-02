# PR #071 — Thermal Runaway & Semenov Criterion Lab

## Summary
- **Backend (`services/chemistry`)**: Added `ThermalRunawayService` computing Semenov number ($\Psi$), critical runaway threshold ($e^{-1}$), adiabatic temperature rise ($\Delta T_{ad}$), and heat-generation vs. heat-removal curves.
- **API**: Exposed `POST /api/v1/chemistry/thermal-runaway/simulate` with Pydantic v2 validation.
- **Frontend**: Added `thermalRunawayService.ts` (with offline scientific fallback) and `ThermalRunawayWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
