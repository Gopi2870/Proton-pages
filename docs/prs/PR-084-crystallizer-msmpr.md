# PR #84: MSMPR Crystallizer & Population Balance Lab

- **Backend**: `MsmprService` implementing the Mixed-Suspension Mixed-Product-Removal (MSMPR) population balance (`L_D = 3*G*tau`, `L_avg = 4*G*tau`, `M_T = 6*k_v*rho_c*n0*(G*tau)^4`).
- **API**: `POST /api/v1/chemistry/msmpr/simulate`
- **Frontend**: `MsmprWorkstation` registered as Rig #84 in `VirtualLabPage.tsx`.
