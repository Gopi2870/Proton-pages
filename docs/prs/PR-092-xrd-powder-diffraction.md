# PR #45 — X-Ray Powder Diffraction & Bragg's Law Indexing Lab (Rig #45)

## Problem
Materials chemistry students need an interactive XRD simulator demonstrating Bragg's Law ($n\lambda = 2d\sin\theta$), Bravais lattice systematic absences, and Scherrer crystallite size broadening.

## Implementation
- **Backend**:
  - `services/chemistry/app/data/xrd_diffraction_data.py`: Curated cubic crystal standards (Si, NaCl, Cu, Fe, Al, SrTiO3).
  - `services/chemistry/app/services/xrd_diffraction_service.py`: Computes allowed $(hkl)$ reflections, $d$-spacings, $2\theta$ positions, and Scherrer FWHM.
  - `services/chemistry/app/api/v1/endpoints/xrd_diffraction.py`: Exposes `/api/v1/chemistry/xrd/crystals` and `/simulate`.
- **Frontend**:
  - `src/components/chemistry/materials/XrdDiffractionWorkstation.tsx` and `src/services/xrdDiffractionService.ts` wired into `VirtualLabPage.tsx` as Rig #45.

## Verification
- Backend: `pytest`, `audit_openapi_security.py`, `count_loc.py`
- Frontend: `tsc --noEmit`, `vitest run --run`, `vite build`
