# PR #31: Enzyme Catalysis, Reversible Inhibition & Allosteric Kinetics Lab (Rig #32)

## Overview
Adds a biochemical kinetics simulation engine supporting Michaelis-Menten, Hill allosteric cooperativity, Haldane substrate inhibition, reversible inhibition modes, and RK4 progress curves as Rig #32.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/enzyme_kinetics_data.py`: 6 curated enzymes (`Carbonic Anhydrase II`, `alpha-Chymotrypsin`, `Catalase`, `Aspartate Transcarbamoylase`, `Acetylcholinesterase`, `Hexokinase`).
  - `services/enzyme_kinetics_service.py`: Reversible inhibition factors ($\alpha, \alpha'$), apparent $V_{\max}/K_m$, Lineweaver-Burk linear parameters, and adaptive-horizon RK4 substrate consumption integration.
  - `api/v1/endpoints/enzyme_kinetics.py`: Exposed `/api/v1/chemistry/enzymes/{presets,simulate}`.
- **Frontend (`src/`)**:
  - `types/enzymeKinetics.ts`, `services/enzymeKineticsService.ts`, and `components/chemistry/enzymes/EnzymeKineticsWorkstation.tsx` mounted as Rig #32 in `VirtualLabPage.tsx`.

## Verification
- Backend tests (`test_enzyme_kinetics.py`, `test_enzyme_kinetics_api.py`), OpenAPI RBAC audit, Vitest (`enzymeKineticsService.test.ts`), `tsc`, and `vite build`.
