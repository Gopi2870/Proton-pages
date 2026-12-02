# PR #073 — Ion-Exchange Column & Thomas Breakthrough Lab

## Summary
- **Backend (`services/chemistry`)**: Added `IonExchangeService` solving the Thomas breakthrough curve model.
- **API**: Exposed `POST /api/v1/chemistry/ion-exchange/simulate`.
- **Frontend**: Added `ionExchangeService.ts` and `IonExchangeWorkstation.tsx` in `VirtualLabPage.tsx`.
