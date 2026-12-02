# PR #40: Semiconductor Photovoltaics & Shockley-Queisser Limit Lab (Rig #40)

## Overview
Adds AM1.5G solar cell detailed-balance efficiency modeling, illuminated J-V diode curves, and Shockley-Queisser bandgap sweeps as Rig #40.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/photovoltaics_data.py`: Bandgap, record PCE, ideality factor, and EQE parameters for `c-Si`, `GaAs`, `MAPbI3 Perovskite`, `CdTe`, `CIGS`, `Wide-Gap Perovskite`, and `Ge`.
  - `services/photovoltaics_service.py`: AM1.5G photocurrent integration, radiative $V_{oc}(E_g, T, \text{suns})$, Martin Green Fill Factor, and J-V curve generation.
  - `api/v1/endpoints/photovoltaics.py`: Exposed `/api/v1/chemistry/photovoltaics/{materials,simulate}`.
- **Frontend (`src/`)**:
  - `types/photovoltaics.ts`, `services/photovoltaicsService.ts`, and `components/chemistry/materials/PhotovoltaicsWorkstation.tsx` mounted as Rig #40 in `VirtualLabPage.tsx`.

## Verification
- Backend tests (`test_photovoltaics.py`, `test_photovoltaics_api.py`), OpenAPI RBAC audit, Vitest (`photovoltaicsService.test.ts`), `tsc`, and `vite build`.
