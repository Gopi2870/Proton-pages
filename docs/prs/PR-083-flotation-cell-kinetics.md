# PR #83: Froth Flotation Cell & First-Order Kinetics Lab

- **Backend**: `FlotationService` implementing the CSTR bank first-order flotation kinetics model (`R_N = R_inf * [1 - (1 + k*tau)^(-N)]`), tailings grade, and enrichment ratio.
- **API**: `POST /api/v1/chemistry/flotation/simulate`
- **Frontend**: `FlotationWorkstation` registered as Rig #83 in `VirtualLabPage.tsx`.
