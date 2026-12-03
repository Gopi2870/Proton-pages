# PR #99: Electrostatic Precipitator (ESP) & Deutsch-Anderson Lab

- **Backend**: `EspService` implementing the Deutsch-Anderson collection efficiency equation (`eta = 1 - exp(-w * A / Q)`), Specific Collection Area (SCA), and outlet penetration.
- **API**: `POST /api/v1/chemistry/esp/simulate`
- **Frontend**: `EspWorkstation` registered as Rig #99 in `VirtualLabPage.tsx`.
