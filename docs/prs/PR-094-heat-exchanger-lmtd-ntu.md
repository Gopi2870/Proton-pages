# PR #47 — Chemical Engineering Heat Exchanger & LMTD/NTU Design Lab (Rig #47)

## Problem
Chemical engineering students need an interactive $\varepsilon$-NTU and LMTD heat exchanger design lab to compare counterflow and parallel-flow thermal performance.

## Implementation
- **Backend**:
  - `services/chemistry/app/services/heat_exchanger_service.py`: Computes $\varepsilon$-NTU effectiveness, outlet temperatures, thermal duty, and LMTD.
  - `services/chemistry/app/api/v1/endpoints/heat_exchanger.py`: Exposes `/api/v1/chemistry/heat-exchanger/design`.
- **Frontend**:
  - `src/components/chemistry/engineering/HeatExchangerWorkstation.tsx` and `src/services/heatExchangerService.ts` wired into `VirtualLabPage.tsx` as Rig #47.

## Verification
- Backend: `pytest`, `audit_openapi_security.py`, `count_loc.py`
- Frontend: `tsc --noEmit`, `vitest run --run`, `vite build`
