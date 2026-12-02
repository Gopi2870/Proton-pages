# PR #074 — Spray Dryer & Droplet Evaporation Lab

## Summary
- **Backend (`services/chemistry`)**: Added `SprayDryerService` computing evaporation rate, thermal efficiency, and $d^2$-law droplet evaporation time.
- **API**: Exposed `POST /api/v1/chemistry/spray-dryer/simulate`.
- **Frontend**: Added `sprayDryerService.ts` and `SprayDryerWorkstation.tsx` in `VirtualLabPage.tsx`.
