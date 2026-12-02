# PR #072 — Stirred-Tank Mixing & Rushton Turbine Scale-Up Lab

## Summary
- **Backend (`services/chemistry`)**: Added `AgitatorMixingService` computing impeller Reynolds number, Rushton turbine power number ($N_p$), shaft power, and $P/V$ scale-up.
- **API**: Exposed `POST /api/v1/chemistry/agitator-mixing/simulate`.
- **Frontend**: Added `agitatorMixingService.ts` and `AgitatorMixingWorkstation.tsx` in `VirtualLabPage.tsx`.
