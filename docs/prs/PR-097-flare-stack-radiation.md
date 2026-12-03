# PR #97: Flare Stack Thermal Radiation & API 521 Lab

- **Backend**: `FlareStackService` implementing the API 521 point-source thermal radiation model (`K = tau*F*Q / (4*pi*R^2)`) and continuous personnel exposure limit check.
- **API**: `POST /api/v1/chemistry/flare-stack/simulate`
- **Frontend**: `FlareStackWorkstation` registered as Rig #97 in `VirtualLabPage.tsx`.
