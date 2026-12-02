# PR #049 — Packed-Bed Catalytic Reactor (PBR) & Thiele Modulus Lab

## Summary
- **Backend (`services/chemistry`)**: Added `PackedBedReactorService` with Ergun pressure-drop equation, spherical/slab/cylinder Thiele modulus & internal effectiveness factor ($\eta$), Weisz-Prater criterion ($C_{WP}$), and axial pressure-conversion integration.
- **API**: Exposed `POST /api/v1/chemistry/packed-bed-reactor/simulate` with Pydantic v2 validation.
- **Frontend**: Added `packedBedReactorService.ts` (with offline scientific fallback) and `PackedBedReactorWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
