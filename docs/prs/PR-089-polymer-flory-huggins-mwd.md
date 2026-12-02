# PR #42 — Polymer Molecular Weight Distributions & Flory-Huggins Thermodynamics (Rig #42)

## Problem
Polymer chemistry learners need interactive tools connecting Schulz-Zimm molecular weight distributions ($M_n$, $M_w$, PDI) with Flory-Huggins solution thermodynamics ($\chi(T)$, $\chi_c$, $\Delta G_{\text{mix}}$) and Mark-Houwink intrinsic viscosity.

## Implementation
- **Backend**:
  - `services/chemistry/app/data/polymer_flory_data.py`: Curated polymer-solvent systems with $\chi(T)$ and Mark-Houwink parameters.
  - `services/chemistry/app/services/polymer_flory_service.py`: Computes $\chi$, $\chi_c$, $\Delta G_{\text{mix}}/RT$, spinodal curve, $M_n$, $M_w$, PDI, and $[\eta]$.
  - `services/chemistry/app/api/v1/endpoints/polymer_flory.py`: Exposes `/api/v1/chemistry/polymer-flory/systems` and `/analyze`.
- **Frontend**:
  - `src/components/chemistry/materials/PolymerFloryWorkstation.tsx` and `src/services/polymerFloryService.ts` wired into `VirtualLabPage.tsx` as Rig #42.

## Verification
- Backend: `pytest`, `audit_openapi_security.py`, `count_loc.py`
- Frontend: `tsc --noEmit`, `vitest run --run`, `vite build`
