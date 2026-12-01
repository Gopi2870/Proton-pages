# PR #33: Complexometric EDTA Chelometry & Conditional Stability Lab (Rig #34)

## Overview
Adds quantitative EDTA hexaprotic pH speciation (`alpha_Y4-`), conditional formation constants ($K_f' = \alpha_{Y^{4-}} K_f$), minimum pH endpoint feasibility bounds, and exact unified quadratic pM titration curves as Rig #34.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/edta_chelometry_data.py`: Harris stepwise EDTA $pK_a$ constants (`0.0, 1.50, 2.00, 2.69, 6.13, 10.37`) and 14 metal-EDTA stability constants ($\log K_f$) with metallochromic indicators and masking notes.
  - `services/edta_chelometry_service.py`: Exact $\alpha_{Y^{4-}}(\text{pH})$, conditional $\log K_f'$, feasibility threshold check ($\ge 6.0$), binary search for minimum buffer pH, and 15-point pM titration curves.
  - `api/v1/endpoints/edta_chelometry.py`: Exposed `/api/v1/chemistry/chelometry/{metals,simulate}`.
- **Frontend (`src/`)**:
  - `types/edtaChelometry.ts`, `services/edtaChelometryService.ts`, and `components/chemistry/chelometry/EdtaChelometryWorkstation.tsx` mounted as Rig #34 in `VirtualLabPage.tsx`.

## Verification
- Backend tests (`test_edta_chelometry.py`, `test_edta_chelometry_api.py`), OpenAPI RBAC audit, Vitest (`edtaChelometryService.test.ts`), `tsc`, and `vite build`.
