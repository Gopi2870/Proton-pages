# Pull Request: Security Hardening, RBAC Enforcement, Education API Alignment & CI Repair

**Branch**: `fix/security-auth-rbac-and-education-sync` → `main`  
**Type**: Security & Architecture Fix

---

## Problem Being Solved

Repository security and integration audit identified several critical vulnerabilities and frontend-backend mismatches:
1. **Self-Registration Privilege Escalation**: `POST /api/v1/auth/register` accepted arbitrary `role` values (`"admin"`, `"teacher"`, etc.), allowing unauthenticated users to create administrator accounts.
2. **Broken RBAC Enforcement**: `require_role` used substring matching (`"admin" not in user.role`) and depended on `get_current_user_or_guest` instead of requiring real authentication (`get_current_user`).
3. **Missing Auth Rate Limiting & Hardcoded Defaults**: `/auth/login` and `/auth/register` had no rate limiting; `dependencies.py` seeded a static guest password; `session.py`/`alembic/env.py` had default PostgreSQL credentials in source.
4. **Insecure CORS & Missing Security Headers**: `CORSMiddleware` combined `allow_origins=["*"]` with `allow_credentials=True` and lacked security response headers.
5. **Broken Education & Admin Client Contracts**: `src/services/educationService.ts` called outdated/non-existent endpoints (`/education/assignments`, `/education/submit`, `/education/submissions`, `PATCH /admin/users/...`) and failed to map `snake_case` backend JSON into `camelCase` TypeScript types.
6. **Course Ownership & Telemetry Bugs**: Any teacher could grade/create assignments for another instructor's course; `GET /admin/campus-stats` returned inflated offset counts; `.github/workflows/ci.yml` omitted required FastAPI/SQLAlchemy/httpx dependencies.

---

## Implementation Details

- **Authentication & RBAC (`auth.py`, `schemas/user.py`, `dependencies.py`, `rate_limit.py`)**:
  - Restricted self-registration to `student` and `researcher`; privileged role assignment rejects with `HTTP 403`.
  - Fixed `require_role` to use exact equality (`user.role != "admin"`) and `Depends(get_current_user)` (returning `401` when unauthenticated, `403` for insufficient role).
  - Implemented `SlidingWindowRateLimiter` (`AUTH_RATE_LIMIT_PER_MINUTE`) on `/auth/login` and `/auth/register`, pruned expired sessions on login, replaced static guest secret with `secrets.token_urlsafe(32)`, and blocked guest password login.
- **Gateway & DB Security (`server.py`, `config.py`, `session.py`, `alembic/env.py`)**:
  - Replaced wildcard CORS with configurable `CORS_ORIGINS`; added `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` headers; added `sys.path` guard for root `uvicorn` startup.
  - Replaced hardcoded PostgreSQL credentials fallback with local SQLite dev URL when `DATABASE_URL` is unset.
- **Education & Admin Alignment (`education.py`, `admin.py`, `schemas/education.py`, `educationService.ts`, `vite.config.ts`)**:
  - Enforced instructor course ownership and `0 <= score <= max_points` grading validation; added `GET /education/teacher/submissions`.
  - Added `PATCH` aliases and self-lockout protection in `admin.py`; replaced synthetic offsets in `/admin/campus-stats` with authentic DB counts.
  - Updated `educationService.ts` endpoints and added `snake_case` -> `camelCase` response mappers; added `/api` dev proxy in `vite.config.ts`.
- **CI Pipeline (`.github/workflows/ci.yml`)**:
  - Installed full backend runtime/test dependencies (`-e "./services/chemistry[test]" email-validator`), added `compileall`, `tsc --noEmit`, and `npm audit --omit=dev --audit-level=high`.

---

## Testing & Verification Performed

- **Pytest (`services/chemistry/tests`)**: **608 passed** (including new security tests for privilege escalation, `401`/`403` RBAC, substring bypass guard, multi-teacher course isolation, score bounds, authentic campus stats, security headers, and sliding-window rate limiting).
- **Vitest (`npm test -- --run`)**: **242 passed** across 44 test files (including snake_case -> camelCase hydration test in `educationService.test.ts`).
- **TypeScript & Build (`tsc --noEmit && npm run build`)**: 0 type errors, production bundle succeeded.
- **Production Dependency Audit (`npm audit --omit=dev --audit-level=high`)**: 0 vulnerabilities.
