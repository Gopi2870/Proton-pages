# PR #76: Ultrafiltration & Gel-Layer Concentration Polarization Lab

- **Backend**: `UltrafiltrationService` implementing Darcy's law pressure-controlled flux and film-theory gel-layer limiting flux (`J_gel = k * ln(C_g / C_b)`), wall concentration, and apparent fouling resistance.
- **API**: `POST /api/v1/chemistry/ultrafiltration/simulate`
- **Frontend**: `UltrafiltrationWorkstation` registered as Rig #76 in `VirtualLabPage.tsx`.
