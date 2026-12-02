# PR #48 — Adsorption Isotherms (Langmuir, Freundlich & BET Surface Area) Lab (Rig #48)

## Problem
Surface chemistry and catalysis learners need an interactive isotherm simulator comparing Langmuir, Freundlich, and BET models with $N_2$ specific surface area ($S_{\text{BET}}$) calculation.

## Implementation
- **Backend**:
  - `services/chemistry/app/services/adsorption_isotherm_service.py`: Computes Langmuir, Freundlich, and BET isotherms plus $N_2$ BET surface area.
  - `services/chemistry/app/api/v1/endpoints/adsorption_isotherm.py`: Exposes `/api/v1/chemistry/adsorption/simulate`.
- **Frontend**:
  - `src/components/chemistry/surface/AdsorptionIsothermWorkstation.tsx` and `src/services/adsorptionIsothermService.ts` wired into `VirtualLabPage.tsx` as Rig #48.

## Verification
- Backend: `pytest`, `audit_openapi_security.py`, `count_loc.py`
- Frontend: `tsc --noEmit`, `vitest run --run`, `vite build`
