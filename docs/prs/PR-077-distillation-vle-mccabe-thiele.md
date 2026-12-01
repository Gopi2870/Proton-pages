# PR #30: Binary Fractional Distillation & McCabe-Thiele Antoine VLE Designer (Rig #31)

## Overview
Adds binary Antoine VLE calculation with Margules non-ideality and graphical McCabe-Thiele distillation column stage stepping as Rig #31 in the Virtual Lab.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/distillation_data.py`: 14 Antoine vapor-pressure parameter sets and 5 binary separation benchmarks (`Benzene/Toluene`, `n-Hexane/n-Heptane`, `n-Pentane/n-Hexane`, `Methanol/Water`, `Toluene/o-Xylene`).
  - `services/distillation_service.py`: Bubble-point bisection root finder, Margules liquid activity coefficients, Underwood pinch $R_{\min}$, and stage-by-stage equilibrium stepping returning theoretical trays, Murphree actual trays, and optimal feed stage.
  - `api/v1/endpoints/distillation.py`: Exposed `/api/v1/chemistry/distillation/{components,presets,mccabe-thiele}`.
- **Frontend (`src/`)**:
  - `types/distillation.ts`, `services/distillationService.ts`, and `components/chemistry/distillation/DistillationWorkstation.tsx` mounted as Rig #31 in `VirtualLabPage.tsx`.

## Verification
- Backend tests (`test_distillation.py`, `test_distillation_api.py`), OpenAPI RBAC audit, Vitest (`distillationService.test.ts`), `tsc`, and `vite build`.
