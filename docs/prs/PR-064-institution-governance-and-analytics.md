# PR #17: Institution Enterprise Analytics, Audit Action Filtering & Formula-Safe Audit Export

## Problem Statement
`InstitutionAnalyticsPage.tsx` and `InstitutionUsersPage.tsx` previously rendered static mock numbers, `InstitutionDashboardPage.tsx` fell back to synthetic placeholder figures when telemetry loaded lazily, and `/admin/audit-logs` lacked backend `action`/`target_type` query filters or CSV export.

## Implementation Details
- **Backend Endpoints (`services/chemistry/app/api/v1/endpoints/admin.py`, `schemas/education.py`)**:
  - Added `GET /api/v1/admin/analytics` (`AdminEnterpriseAnalyticsResponse`) returning real DB counts across users, active/suspended accounts, roles, courses, assignments, submissions, saved virtual experiments, quiz attempts, mean quiz score, and audit log events.
  - Added `action` and `target_type` query filters to `GET /api/v1/admin/audit-logs`.
- **Frontend Governance Wiring**:
  - Wired `InstitutionAnalyticsPage.tsx` and `InstitutionUsersPage.tsx` to live `/admin/analytics` and `/admin/campus-stats` responses.
  - Added an `Enterprise Analytics` tab, audit action dropdown filter, and formula-safe CSV audit export button (`educationService.buildAuditLogsCsv`) to `InstitutionDashboardPage.tsx`.

## Verification
- Backend integration suite (`services/chemistry/tests/integration/test_admin_analytics_api.py`)
- Frontend Vitest suite (`src/services/educationService.test.ts`), `npx tsc --noEmit`, `npm run build`, and `pytest --cov=services/chemistry/app --cov-fail-under=80`
