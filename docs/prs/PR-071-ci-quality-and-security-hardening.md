# PR #24: CI Quality, Dependency Security & OpenAPI/RBAC Contract Hardening

## Problem Statement
DevDependencies had non-breaking advisory fixes available (`npm audit fix`), and the CI pipeline did not yet enforce automated verification that every `/api/v1/admin/*` and `/api/v1/education/teacher/*` route declares OpenAPI authentication security or passes unauthenticated rejection checks.

## Implementation Details
- Ran `npm audit fix` (non-breaking lockfile updates) while keeping zero high/critical production vulnerabilities.
- Added `scripts/audit_openapi_security.py` and wired it into `.github/workflows/ci.yml`.
- Added `services/chemistry/tests/integration/test_security_headers_and_openapi.py` covering HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), OpenAPI schema generation, and `401`/`403` rejection on privileged routes.

## Verification
- `python scripts/audit_openapi_security.py`, `npm audit --omit=dev --audit-level=high`
- Full `pytest` (`--cov=services/chemistry/app --cov-fail-under=80`), `npx tsc --noEmit`, `npm test -- --run`, and `npm run build`
