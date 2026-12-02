# PR #064 — Centrifugal Separation & Sigma Factor Scale-Up Lab

## Summary
- **Backend (`services/chemistry`)**: Added `CentrifugeSeparationService` computing Ambler Sigma factor ($\Sigma$), relative centrifugal force (RCF), and cut particle diameter ($d_{50}$).
- **API**: Exposed `POST /api/v1/chemistry/centrifuge-separation/simulate` with Pydantic v2 validation.
- **Frontend**: Added `centrifugeSeparationService.ts` (with offline scientific fallback) and `CentrifugeSeparationWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
