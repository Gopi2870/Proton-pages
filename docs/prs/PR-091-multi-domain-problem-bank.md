# PR #44 — Multi-Domain Chemistry Problem & Worked-Solution Bank (Rig #44)

## Problem
Students need interactive, numerically graded university-level chemistry problems with step-by-step worked solutions across equilibrium, kinetics, electrochemistry, quantum mechanics, and spectroscopy.

## Implementation
- **Backend**:
  - `services/chemistry/app/data/problem_bank_data.py`: Curated problem bank with equations, tolerances, units, and worked solutions.
  - `services/chemistry/app/services/problem_bank_service.py`: Domain filtering and numerical tolerance grading.
  - `services/chemistry/app/api/v1/endpoints/problem_bank.py`: Exposes `/api/v1/chemistry/problem-bank/problems` and `/grade`.
- **Frontend**:
  - `src/components/chemistry/education/ProblemBankWorkstation.tsx` and `src/services/problemBankService.ts` wired into `VirtualLabPage.tsx` as Rig #44.

## Verification
- Backend: `pytest`, `audit_openapi_security.py`, `count_loc.py`
- Frontend: `tsc --noEmit`, `vitest run --run`, `vite build`
