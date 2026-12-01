# PR #27: Electrolyte Activity, Debye-Hückel & Kohlrausch Conductivity Engine (Rig #28)

## Overview
Adds temperature-dependent aqueous electrolyte activity coefficient modeling, ionic strength mixing, and molar conductivity profiling as Rig #28.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/electrolyte_data.py`: 22 Kielland ion-size parameters (`a_i` in Å), limiting ionic conductivities (`λ°`), Stokes-Einstein diffusion constants, and 8 strong/weak electrolyte salts.
  - `services/electrolyte_service.py`: Malmberg-Maryott `ε(T)` water dielectric fit, Debye-Hückel `A(T)` & `B(T)`, Limiting Debye-Hückel / Extended Kielland Debye-Hückel / Davies models, Ostwald quadratic dissociation for weak acids (`CH3COOH`), and Kohlrausch molar conductivity curve generator.
  - `api/v1/endpoints/electrolyte.py`: Exposed `/api/v1/chemistry/electrolytes/{ions,salts,analyze}`.
- **Frontend (`src/`)**:
  - `types/electrolyte.ts`, `services/electrolyteService.ts`, and `components/chemistry/electrolyte/ElectrolyteActivityWorkstation.tsx` wired into `VirtualLabPage.tsx` (Rig #28).

## Verification
- Backend unit + API tests (`test_electrolyte.py`, `test_electrolyte_api.py`), OpenAPI RBAC audit, Vitest (`electrolyteService.test.ts`), `tsc`, and `vite build`.
