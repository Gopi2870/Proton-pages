# PR #26: Organic Retrosynthesis & Protecting Group Orthogonality Engine (Rig #27)

## Overview
Adds a multi-step organic synthesis route analyzer, Corey synthon disconnection library, and protecting-group orthogonality checker as Rig #27 in the Virtual Lab.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/retrosynthesis_data.py`: 12 named C-C & FGI disconnection transforms (Diels-Alder, Aldol, Grignard, Suzuki, Wittig/HWE, Friedel-Crafts, Michael, HATU Amide, Reductive Amination, Epoxide Opening, Sonogashira, Swern/DMP), 7 protecting group reagent stability profiles (`TBS`, `Bn`, `THP`, `1,3-Dioxolane`, `Boc`, `Cbz`, `Fmoc`), and 5 industrial/medicinal multi-step synthesis trees (`Ibuprofen BHC`, `Paracetamol`, `Lidocaine`, `Propranolol`, `(E)-4-Methoxystilbene`).
  - `services/retrosynthesis_service.py` & `api/v1/endpoints/retrosynthesis.py`: Computes cumulative multi-step yields, green atom economy percentages, and orthogonal protecting-group replacement recommendations under `/api/v1/chemistry/retrosynthesis/*`.
- **Frontend (`src/`)**:
  - `types/retrosynthesis.ts`, `services/retrosynthesisService.ts`, and `components/chemistry/retrosynthesis/RetrosynthesisWorkstation.tsx` wired into `VirtualLabPage.tsx` (Rig #27).

## Verification
- Backend tests (`test_retrosynthesis.py`, `test_retrosynthesis_api.py`), OpenAPI RBAC security audit, Vitest (`retrosynthesisService.test.ts`), `tsc --noEmit`, and `vite build`.
