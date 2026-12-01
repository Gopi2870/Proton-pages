# Proton Pages — Comprehensive Repository Audit, Architecture Plan & Backlog

**Audit Date**: 2026-12-01  
**Repository**: `Gopi2870/Proton-pages` (`https://github.com/Gopi2870/Proton-pages.git`)  
**Default Branch**: `main`  

---

## 1. Verified Baseline Metrics (Pre-Phase 3)

| Metric | Verified Baseline | Engineering Target | Gap |
|---|---:|---:|---:|
| **Authored Non-Blank LOC** | **165,789** (across 635 tracked files) | **500,000+** | +334,211 LOC |
| **First-Party Code (Frontend + Backend)** | **87,661** (53,736 FE + 33,925 BE) | — | — |
| **Independent Tests LOC** | **10,304** (134 test files) | — | — |
| **Reference Datasets LOC** | **63,471** (17 dataset files) | — | — |
| **Total Commits on `main`** | **119** | **100+** (meaningful) | Target met; maintain discipline |
| **Actual GitHub Pull Requests** | **10** (PRs #1–#10, all merged) | **80+** | +70 genuine GitHub PRs |
| **Remote Branches** | **37** | — | — |
| **GitHub Authentication (`gh auth status`)** | **Unauthenticated** (requires `gh auth login` or `GH_TOKEN`) | Authenticated | **Blocked on user auth for remote PR creation** |
| **Production npm Vulnerabilities** | **0** | **0** | Clean |
| **Dev npm Vulnerabilities** | **5** (1 high: `vite`; 4 moderate: `esbuild`, `vitest`, `@vitest/mocker`, `postcss-selector-parser`) | **0** | Upgrade Vite/Vitest dev toolchain |

---

## 2. Phase 1 Audit Findings

### A. Critical Security & Authorization Findings
1. **Self-Registration Privilege Escalation (`services/chemistry/app/schemas/user.py`, `auth.py`)**:
   - `UserCreate.role` accepts arbitrary strings defaulting to `"student"`; `POST /api/v1/auth/register` persists `payload.role` directly, allowing any anonymous client to register as `"admin"` or `"teacher"`.
   - **Resolution**: Restrict self-registration to `"student"` and `"researcher"`; reject privileged roles (`admin`, `teacher`, `instructor`) with `HTTP 403 Forbidden`. Role elevation must go through admin governance endpoints (`PUT /admin/users/{id}/role`).
2. **Broken RBAC Substring Check & Guest Bypass (`services/chemistry/app/core/dependencies.py`)**:
   - `require_role(*allowed_roles)` used `"admin" not in user.role` (substring match instead of exact `user.role != "admin"`).
   - `require_role` depended on `get_current_user_or_guest` instead of `get_current_user`, returning `403` instead of `401` on unauthenticated calls and risking guest access if `"student"` were passed to `require_role`.
   - `get_or_create_default_guest` seeded a static hardcoded password (`"guest_secret_123!"`).
   - **Resolution**: Use exact role matching, depend on `get_current_user` in `require_role`, and generate random high-entropy secrets for guest records while blocking guest password login.
3. **CORS Wildcard with Credentials (`services/chemistry/app/server.py`)**:
   - `CORSMiddleware` configured `allow_origins=["*"]` with `allow_credentials=True`.
   - **Resolution**: Configure explicit allowed origins via `CORS_ORIGINS` env var (defaulting to local Vite/dev ports) and add security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
4. **Missing Course Ownership & Grade Bounds Checks (`services/chemistry/app/api/v1/endpoints/education.py`)**:
   - Any teacher could create assignments, view submissions, or grade submissions for another instructor's course.
   - `grade_submission` did not validate `score <= assignment.max_points`.
   - **Resolution**: Enforce `course.instructor_id == current_user.id or current_user.role == "admin"` and validate score bounds (`0 <= score <= max_points`).
5. **Hardcoded Database Default Credentials (`services/chemistry/app/db/session.py`, `alembic/env.py`)**:
   - Default `DATABASE_URL` embedded plaintext credentials (`postgresql://proton:proton_secret@...`).
   - **Resolution**: Default to local SQLite (`sqlite:///./proton_pages_dev.db`) when `DATABASE_URL` is unset, keeping PostgreSQL configured via environment variables in Docker/production.
6. **Missing Auth Rate Limiting**:
   - `/api/v1/auth/login` and `/api/v1/auth/register` lacked rate limiting against brute-force attacks.
   - **Resolution**: Add sliding-window per-client rate limiting middleware/dependency on auth routes.

### B. Frontend-Backend Contract & Architecture Bugs
1. **Broken Education Client Routes (`src/services/educationService.ts` vs `education.py` & `admin.py`)**:
   - `getStudentAssignments` called `/education/assignments` instead of `/education/student/assignments`.
   - `submitLabAssignment` called `/education/submit` instead of `/education/student/assignments/{id}/submit`.
   - `createAssignment` called `/education/assignments` instead of `/education/teacher/assignments`.
   - `getTeacherSubmissions` called `/education/submissions` (missing route) instead of `/education/teacher/submissions` / `/education/teacher/assignments/{id}/submissions`.
   - `gradeSubmission` called `/education/submissions/{id}/grade` instead of `/education/teacher/submissions/{id}/grade`.
   - `updateUserRole` & `updateUserStatus` sent `PATCH` while backend only exposed `PUT`.
   - Response schemas returned `snake_case` while frontend components expected `camelCase`.
2. **Inflated Telemetry (`services/chemistry/app/api/v1/endpoints/admin.py`)**:
   - `get_campus_stats` returned artificial offsets (`user_count + 1840`, `experiments_count + 14200`) instead of authentic DB telemetry.
3. **Unwired / Static Placeholder Frontend Pages**:
   - `AchievementsPage.tsx`, `StudyPlannerPage.tsx`, `ProfilePage.tsx`, `TeacherAnalyticsPage.tsx`, `TeacherStudentsPage.tsx`, `InstitutionAnalyticsPage.tsx`, `InstitutionUsersPage.tsx`, and `LandingPage.tsx` contain static mock data and are not wired into `App.tsx`, `Sidebar.tsx`, or live backend services.
4. **Missing Frontend Authentication Flow**:
   - `App.tsx` hardcodes `CURRENT_USER` (`Elena Rostova`) without Login/Register/Logout UI wired to `/api/v1/auth/*` and `tokenStorage`.

### C. CI/CD & Tooling Gaps (`.github/workflows/ci.yml`)
1. `backend-verification` only installs `pydantic pytest pytest-cov`, omitting `fastapi`, `uvicorn`, `sqlalchemy`, `alembic`, `httpx`, and `email-validator`.
2. No linting (`ruff`, `eslint`) or automated dependency vulnerability scanning (`npm audit`, `pip-audit`).

---

## 3. Phase 2 Architecture & Prioritized Improvement Backlog

### Track A — Security, Auth, CI/CD & Core Sync (Immediate)
1. **`fix/security-auth-rbac-and-education-sync` (Active First Branch)**
   - Harden registration RBAC, `require_role`, CORS, security headers, rate limiting, and DB defaults.
   - Align `educationService.ts`, `education.py`, and `admin.py` contracts with authentic telemetry and course ownership checks.
   - Repair `.github/workflows/ci.yml` backend dependencies, add Ruff/TypeScript checks, and add security integration tests.
2. **`feat/frontend-auth-and-user-context`**
   - Build `AuthContext`, Login/Register modal, session persistence, dynamic `ProfilePage`, and role-aware portal visibility.
3. **`fix/dependency-security-and-ci-linting`**
   - Upgrade Vite/Vitest dev dependencies to resolve the 5 dev audit advisories, add ESLint + Ruff configs, and integrate automated security scanning in CI.

### Track B — Student, Teacher & Institution Platforms
4. **`feat/student-quiz-assessment-backend`**: Persistent quiz attempts, randomized ACS-aligned question bank, adaptive topic recommendations, and XP/achievement engine.
5. **`feat/student-study-planner-and-achievements`**: Wire `StudyPlannerPage`, `AchievementsPage`, and `StudentProgressPage` into `App.tsx` and backend persistence.
6. **`feat/teacher-class-management-and-analytics`**: Real cohort analytics, item discrimination indices, rubric authoring, and CSV/JSON gradebook export endpoints (`TeacherAnalyticsPage`, `TeacherStudentsPage`).
7. **`feat/institution-governance-and-analytics`**: Real campus analytics, course catalog management, and filterable audit logs (`InstitutionAnalyticsPage`, `InstitutionUsersPage`).

### Track C — Scientific Chemistry Engine & Virtual Laboratory Expansion (Toward 500k+ LOC)
8. **`feat/atmospheric-aerosol-microphysics` (PR #059)**: Multiphase aerosol modal size distributions, $\text{H}_2\text{SO}_4-\text{NH}_3-\text{H}_2\text{O}$ nucleation, Brownian coagulation, and thermodynamic gas-particle partitioning.
9. **`feat/computational-spectroscopy-uv-ir-nmr`**: Full backend + frontend coupled UV-Vis/FTIR/1H-13C NMR multiplet and Karplus J-coupling simulator.
10. **`feat/chemical-safety-ghs-nfpa-engine`**: Comprehensive GHS/NFPA-704 chemical compatibility matrix, incompatibility reaction predictor, and safety data sheet (SDS) explorer.
11. **`feat/organometallic-catalysis-cross-coupling`**: Catalytic cycle solver (Suzuki, Heck, Buchwald-Hartwig, olefin metathesis), Tolman cone angle / electronic parameter explorer.
12. **`feat/solid-state-band-structure-semiconductors`**: Kronig-Penney / tight-binding band diagrams, Fermi-Dirac carrier concentrations, and Bragg-Williams order-disorder transitions.
13. **`feat/bioinorganic-metalloenzymes-oxygen-transport`**: Hemoglobin/myoglobin Hill/Adair cooperative $\text{O}_2$ binding curves, Bohr effect, and nitrogenase/cytochrome redox cascades.
14. **`feat/cheminformatics-qsar-admet-descriptors`**: Lipinski/Veber drug-likeness, topological indices (Wiener, Zagreb, Balaban), and QSAR linear regression builder.
15. **`feat/e2e-playwright-and-accessibility-wcag`**: Playwright E2E test suite for student/teacher/lab workflows, ARIA keyboard navigation, and responsive UI polish.
