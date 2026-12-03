# PR #89: Orifice & Venturi Differential-Pressure Flow Meter Lab

- **Backend**: `OrificeMeterService` implementing the ISO 5167 orifice flow equation (`Q = C_d * A_0 * sqrt(2*dP / (rho*(1-beta^4)))`), mass flow, and permanent pressure loss.
- **API**: `POST /api/v1/chemistry/orifice-meter/simulate`
- **Frontend**: `OrificeMeterWorkstation` registered as Rig #89 in `VirtualLabPage.tsx`.
