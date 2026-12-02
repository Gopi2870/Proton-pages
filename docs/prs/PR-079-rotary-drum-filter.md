# PR #79: Rotary Vacuum Drum Filter & Cake Filtration Lab

- **Backend**: `RotaryFilterService` implementing constant-pressure rotary vacuum drum filtration (`V_cycle = A * sqrt(2 * dP * f * t_c / (mu * alpha * c))`), volumetric filtrate rate, cake production, and cake thickness.
- **API**: `POST /api/v1/chemistry/rotary-filter/simulate`
- **Frontend**: `RotaryFilterWorkstation` registered as Rig #79 in `VirtualLabPage.tsx`.
