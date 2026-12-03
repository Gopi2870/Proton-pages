# PR #93: Gas Compressor & Isentropic Efficiency Lab

- **Backend**: `CompressorService` implementing ideal-gas isentropic compression (`T2s = T1 * (P2/P1)^((k-1)/k)`), actual discharge temperature, and shaft power.
- **API**: `POST /api/v1/chemistry/compressor/simulate`
- **Frontend**: `CompressorWorkstation` registered as Rig #93 in `VirtualLabPage.tsx`.
