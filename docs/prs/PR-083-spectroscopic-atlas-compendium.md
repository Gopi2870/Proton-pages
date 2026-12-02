# PR #36: Multi-Technique NMR / FTIR / UV-Vis / EI-MS Spectral Atlas & Peak Matcher (Rig #37)

## Overview
Adds a searchable spectroscopic functional-group correlation atlas and multi-peak diagnostic scoring engine as Rig #37 in the Virtual Lab.

## Implementation Details
- **Backend (`services/chemistry/app/`)**:
  - `data/spectral_atlas_data.py`: Silverstein/Pretsch spectroscopic reference windows across 14 functional motifs (`Aldehyde`, `Carboxylic Acid`, `Ester`, `Acyclic Ketone`, `Aryl Ketone`, `Amide`, `Alcohol`, `Phenol`, `Nitrile`, `Terminal Alkyne`, `Benzene Ring`, `Alkene`, `Nitro`, `Amine`) covering IR stretches, Fermi/Amide/fingerprint bands, $^{1}\text{H}$ & $^{13}\text{C}$ NMR shifts, UV-Vis $\lambda_{\max}$, and EI-MS fragments/neutral losses.
  - `services/spectral_atlas_service.py`: Multi-criterion weighted peak matching scorer ranking functional motifs from experimental IR, $^{1}\text{H}$, $^{13}\text{C}$, and $m/z$ observations.
  - `api/v1/endpoints/spectral_atlas.py`: Exposed `/api/v1/chemistry/spectral-atlas/{motifs,diagnose}`.
- **Frontend (`src/`)**:
  - `types/spectralAtlas.ts`, `services/spectralAtlasService.ts`, and `components/chemistry/spectroscopy/SpectralAtlasWorkstation.tsx` wired into `VirtualLabPage.tsx` (Rig #37).

## Verification
- Backend tests (`test_spectral_atlas.py`, `test_spectral_atlas_api.py`), OpenAPI RBAC audit, Vitest (`spectralAtlasService.test.ts`), `tsc`, and `vite build`.
