# PR #81: Packed-Bed Pressure Drop & Ergun Equation Lab

- **Backend**: `ErgunService` implementing the Ergun equation (Blake-Kozeny viscous term + Burke-Plummer inertial term) and particle Reynolds number regime classification.
- **API**: `POST /api/v1/chemistry/ergun/simulate`
- **Frontend**: `ErgunWorkstation` registered as Rig #81 in `VirtualLabPage.tsx`.
