# PR #82: Cooling Tower & Merkel NTU Lab

- **Backend**: `CoolingTowerService` implementing 4-point Chebyshev integration of Merkel's enthalpy-driving-force equation (`KaV/L`), cooling range, approach, and thermal effectiveness.
- **API**: `POST /api/v1/chemistry/cooling-tower/simulate`
- **Frontend**: `CoolingTowerWorkstation` registered as Rig #82 in `VirtualLabPage.tsx`.
