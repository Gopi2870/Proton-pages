# PR #94: Steam Turbine & Rankine Cycle Expansion Lab

- **Backend**: `SteamTurbineService` implementing non-ideal Rankine expansion (`h2 = h1 - eta_t*(h1 - h2s)`), shaft power (MW), heat added, and thermal efficiency.
- **API**: `POST /api/v1/chemistry/steam-turbine/simulate`
- **Frontend**: `SteamTurbineWorkstation` registered as Rig #94 in `VirtualLabPage.tsx`.
