# PR #78: Solid-Liquid Leaching & Shrinking-Core Model Lab

- **Backend**: `LeachingService` implementing the ash-layer diffusion-controlled shrinking-core model for spherical particles (`1 - 3(1-X)^(2/3) + 2(1-X) = t/tau`).
- **API**: `POST /api/v1/chemistry/leaching/simulate`
- **Frontend**: `LeachingWorkstation` registered as Rig #78 in `VirtualLabPage.tsx`.
