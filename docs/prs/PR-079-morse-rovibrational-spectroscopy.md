# PR #32: Morse Anharmonic Oscillator & Rovibrational P/R-Branch IR Lab (Rig #33)

## Overview
Adds a quantum anharmonic Morse oscillator, Birge-Sponer dissociation calculator, isotopologue shift analyzer, and Boltzmann-weighted P/R-branch rovibrational IR simulator as Rig #33.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/morse_rovibrational_data.py`: NIST/Huber-Herzberg diatomic constants ($\omega_e$, $\omega_e x_e$, $B_e$, $\alpha_e$, $r_e$, $\mu$) for `1H35Cl`, `2H35Cl`, `12C16O`, `1H19F`, `1H79Br`, `14N16O`, `14N2`, and `16O2`.
  - `services/morse_rovibrational_service.py`: Anharmonic Morse term values $G(v)$, Birge-Sponer $D_e / D_0$ dissociation limits, Morse range parameter $\beta$, and $\alpha_e$-coupled P/R-branch transitions.
  - `api/v1/endpoints/morse_rovibrational.py`: Exposed `/api/v1/chemistry/rovibrational/{molecules,simulate}`.
- **Frontend (`src/`)**:
  - `types/morseRovibrational.ts`, `services/morseRovibrationalService.ts`, and `components/chemistry/spectroscopy/MorseRovibrationalWorkstation.tsx` mounted as Rig #33 in `VirtualLabPage.tsx`.

## Verification
- Backend tests (`test_morse_rovibrational.py`, `test_morse_rovibrational_api.py`), OpenAPI RBAC audit, Vitest (`morseRovibrationalService.test.ts`), `tsc`, and `vite build`.
