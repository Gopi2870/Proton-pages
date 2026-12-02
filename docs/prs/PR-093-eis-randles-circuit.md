# PR #46 — Electrochemical Impedance Spectroscopy (EIS) & Randles Circuit Lab (Rig #46)

## Problem
Electrochemistry and battery students need an interactive Randles-Warburg EIS simulator to explore how $R_s$, $R_{ct}$, $C_{dl}$, and Warburg diffusion $\sigma_W$ shape Nyquist and Bode plots.

## Implementation
- **Backend**:
  - `services/chemistry/app/services/eis_impedance_service.py`: Computes complex Randles-Warburg impedance $Z(\omega)$ across 25 logarithmic frequency points.
  - `services/chemistry/app/api/v1/endpoints/eis_impedance.py`: Exposes `/api/v1/chemistry/eis/simulate`.
- **Frontend**:
  - `src/components/chemistry/electrochemistry/EisImpedanceWorkstation.tsx` and `src/services/eisImpedanceService.ts` wired into `VirtualLabPage.tsx` as Rig #46.

## Verification
- Backend: `pytest`, `audit_openapi_security.py`, `count_loc.py`
- Frontend: `tsc --noEmit`, `vitest run --run`, `vite build`
