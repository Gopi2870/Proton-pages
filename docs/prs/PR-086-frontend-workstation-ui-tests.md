# PR #39: Frontend Virtual Lab Workstations UI & SSR Render Test Suite

## Overview
Adds comprehensive server-side markup rendering and interactive control verification tests across all 14 newly added laboratory workstations (Rigs #26–#39) and `VirtualLabPage`.

## Implementation Details
- `src/components/chemistry/WorkstationsRender.test.tsx`: Validates DOM markup, headings, interactive controls, sliders, and selectors for:
  - `ReferenceHandbookWorkstation` (Rig #26)
  - `RetrosynthesisWorkstation` (Rig #27)
  - `ElectrolyteActivityWorkstation` (Rig #28)
  - `ReactorDesignWorkstation` (Rig #29)
  - `AsymmetricCatalysisWorkstation` (Rig #30)
  - `DistillationWorkstation` (Rig #31)
  - `EnzymeKineticsWorkstation` (Rig #32)
  - `MorseRovibrationalWorkstation` (Rig #33)
  - `EdtaChelometryWorkstation` (Rig #34)
  - `GreenChemistryWorkstation` (Rig #35)
  - `LatimerFrostWorkstation` (Rig #36)
  - `SpectralAtlasWorkstation` (Rig #37)
  - `MineralogyLatticeWorkstation` (Rig #38)
  - `PolyproticSpeciationWorkstation` (Rig #39)
- `src/pages/VirtualLabPage.test.tsx`: Verifies rig switcher tabs render without runtime errors across the Virtual Lab header.

## Verification
- Vitest (`npm test -- --run`), TypeScript check (`npx tsc --noEmit`), and Vite production build (`npm run build`).
