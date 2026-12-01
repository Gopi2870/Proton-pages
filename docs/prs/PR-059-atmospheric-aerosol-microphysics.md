# PR #059: Atmospheric Chemistry & Aerosol Microphysics

**Branch**: `feature/atmospheric-aerosol-microphysics` → `main`  
**Type**: Feature

---

## Problem Being Solved

Proton Pages lacked an atmospheric multiphase chemistry and aerosol microphysics workstation covering aerosol size distributions, coagulation dynamics, inorganic gas-particle thermodynamic partitioning, and visibility optics.

---

## Implementation Details

- **Backend Microphysics Engine ([`atmospheric_aerosol.py`](../../services/chemistry/app/models/atmospheric_aerosol.py), [`atmospheric_aerosol_service.py`](../../services/chemistry/app/services/atmospheric_aerosol_service.py), [`atmospheric_aerosol.py` endpoints](../../services/chemistry/app/api/v1/endpoints/atmospheric_aerosol.py))**:
  - Curated 5 atmospheric regimes (`urban_polluted`, `marine_clean`, `continental_background`, `biomass_burning_plume`, `stratospheric_sulfate`) across nucleation, Aitken, accumulation, and coarse lognormal modes.
  - Implemented Cunningham slip correction, Fuchs-Sutugin transition-regime Brownian coagulation kernels, ternary $\text{H}_2\text{SO}_4-\text{NH}_3-\text{H}_2\text{O}$ nucleation rates, and condensation-sink scavenging trajectories.
  - Implemented ISORROPIA-style $\text{SO}_4^{2-}-\text{NO}_3^--\text{NH}_4^+$ thermodynamic gas-particle equilibrium, Mozurkewich $\text{NH}_4\text{NO}_3$ dissociation $K_p(T)$, $\kappa$-Köhler hygroscopic growth, and Koschmieder optical extinction/visibility calculations.
- **Frontend Dual-Layer Client & Workstation ([`atmosphericAerosolService.ts`](../../src/services/atmosphericAerosolService.ts), [`AtmosphericAerosolWorkstation.tsx`](../../src/components/chemistry/atmospheric/AtmosphericAerosolWorkstation.tsx), [`VirtualLabPage.tsx`](../../src/pages/VirtualLabPage.tsx))**:
  - Built interactive Rig #19 with SVG plots for multimodal number/volume spectra, coagulation trajectories, and $\kappa$-Köhler growth curves.

---

## Testing Performed

- **Pytest**: Added unit tests ([`test_atmospheric_aerosol.py`](../../services/chemistry/tests/unit/test_atmospheric_aerosol.py)) and integration tests ([`test_atmospheric_aerosol_api.py`](../../services/chemistry/tests/integration/test_atmospheric_aerosol_api.py)).
- **Vitest**: Added [`atmosphericAerosolService.test.ts`](../../src/services/atmosphericAerosolService.test.ts).
- **Build & TypeCheck**: Verified `tsc --noEmit` and `npm run build`.
