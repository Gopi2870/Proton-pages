# PR #060 — Flash Drum & Rachford-Rice Multicomponent VLE Lab

## Summary
- **Backend (`services/chemistry`)**: Added `FlashDrumService` solving the Rachford-Rice equation via Newton-Raphson for vapor fraction ($V/F$), phase state, and liquid/vapor compositions ($x_i, y_i$).
- **API**: Exposed `POST /api/v1/chemistry/flash-drum/simulate` with Pydantic v2 validation.
- **Frontend**: Added `flashDrumService.ts` (with offline scientific fallback) and `FlashDrumWorkstation.tsx` integrated into `VirtualLabPage.tsx`.
- **Tests**: Added backend unit & integration tests and frontend Vitest unit tests.
