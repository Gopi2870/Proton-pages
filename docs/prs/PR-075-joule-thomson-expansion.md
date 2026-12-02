# PR #075 — Joule-Thomson Valve & Isenthalpic Expansion Lab

## Summary
- **Backend (`services/chemistry`)**: Added `JouleThomsonService` computing Joule-Thomson coefficient ($\mu_{JT}$), inversion temperature, and outlet temperature.
- **API**: Exposed `POST /api/v1/chemistry/joule-thomson/simulate`.
- **Frontend**: Added `jouleThomsonService.ts` and `JouleThomsonWorkstation.tsx` in `VirtualLabPage.tsx`.
