# PR #43 — Chemical Process Safety & Toxicology LD50/TLV-TWA Compendium (Rig #43)

## Problem
Process safety and laboratory hygiene courses need an interactive calculator for 8-hour TWA exposure ratios, IDLH margins, NFPA 704 ratings, and Saturated Vapor Hazard Ratios (VHR).

## Implementation
- **Backend**:
  - `services/chemistry/app/data/toxicology_compendium_data.py`: Curated dataset of industrial & lab chemicals with CAS, GHS hazards, NFPA 704, ACGIH TLV-TWA, OSHA PEL, IDLH, oral rat LD50, and vapor pressure.
  - `services/chemistry/app/services/toxicology_compendium_service.py`: Computes 8-hr TWA, TLV ratio, IDLH ratio, saturated vapor concentration, and risk classification.
  - `services/chemistry/app/api/v1/endpoints/toxicology_compendium.py`: Exposes `/api/v1/chemistry/toxicology/substances` and `/assess`.
- **Frontend**:
  - `src/components/chemistry/safety/ToxicologyCompendiumWorkstation.tsx` and `src/services/toxicologyCompendiumService.ts` wired into `VirtualLabPage.tsx` as Rig #43.

## Verification
- Backend: `pytest`, `audit_openapi_security.py`, `count_loc.py`
- Frontend: `tsc --noEmit`, `vitest run --run`, `vite build`
