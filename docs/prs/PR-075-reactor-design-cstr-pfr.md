# PR #28: Chemical Reactor Engineering CSTR vs. PFR Levenspiel Design (Rig #29)

## Overview
Adds isothermal and adiabatic CSTR, N-stage tanks-in-series, and PFR Levenspiel reactor sizing solvers as Rig #29 in the Virtual Lab.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/reactor_design_data.py`: Arrhenius pre-exponentials, activation energies, reaction orders, and enthalpies of reaction across 5 liquid/gas industrial presets.
  - `services/reactor_design_service.py`: Composite Simpson integration for PFR volumes, nested bisection solver for equal-volume N-CSTR cascades, Damköhler scaling (`Da`), and adiabatic temperature shifts (`ΔTad`).
  - `api/v1/endpoints/reactor_design.py`: Exposed `/api/v1/chemistry/reactors/{presets,design}`.
- **Frontend (`src/`)**:
  - `types/reactorDesign.ts`, `services/reactorDesignService.ts`, and `components/chemistry/reactors/ReactorDesignWorkstation.tsx` mounted as Rig #29 in `VirtualLabPage.tsx`.

## Verification
- Backend tests (`test_reactor_design.py`, `test_reactor_design_api.py`), OpenAPI RBAC audit, Vitest (`reactorDesignService.test.ts`), `tsc`, and `vite build`.
