# PR #41 — Computational DFT Functional & Basis Set Benchmark Engine (Rig #41)

## Problem
Students and computational chemists need to balance Jacob's Ladder DFT functional accuracy against $N^3$ computational cost and basis set superposition error (BSSE).

## Implementation
- **Backend**:
  - `services/chemistry/app/data/dft_benchmark_data.py`: Curated GMTKN55-inspired benchmark dataset for 8 DFT functionals (PBE, TPSS, r2SCAN, B3LYP, PBE0, M06-2X, CAM-B3LYP, wB97X-D) and 6 basis sets (`6-31G(d,p)` through `def2-QZVP`).
  - `services/chemistry/app/services/dft_benchmark_service.py`: Evaluates predicted MAE, BSSE contribution, dispersion adjustment, and $N^3$ relative compute cost.
  - `services/chemistry/app/api/v1/endpoints/dft_benchmark.py`: Exposes `/api/v1/chemistry/dft-benchmark/functionals`, `/basis-sets`, and `/evaluate`.
- **Frontend**:
  - `src/components/chemistry/quantum/DftBenchmarkWorkstation.tsx` and `src/services/dftBenchmarkService.ts` wired into `VirtualLabPage.tsx` as Rig #41.

## Verification
- Backend: `pytest`, `audit_openapi_security.py`, `count_loc.py`
- Frontend: `tsc --noEmit`, `vitest run --run`, `vite build`
