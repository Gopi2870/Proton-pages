# PR #16: Faculty Cohort Roster, ACS Domain Analytics & Formula-Safe CSV Gradebook

## Problem Statement
`TeacherAnalyticsPage.tsx` and `TeacherStudentsPage.tsx` rendered hardcoded sample arrays disconnected from live FastAPI student enrollment, submission, and quiz attempt records, and `TeacherDashboardPage.tsx` lacked live roster/analytics integration or server-backed CSV export.

## Implementation Details
- **Backend Endpoints (`services/chemistry/app/api/v1/endpoints/education.py`, `schemas/education.py`)**:
  - Added `GET /api/v1/education/teacher/students` returning live DB enrollments joined with `User` records, `AssignmentSubmission` counts, average `QuizAttempt` scores, and automated intervention flags.
  - Added `GET /api/v1/education/teacher/analytics` computing per-course submission averages and per-domain quiz pass rates/mean scores strictly for cohorts managed by the authenticated educator or admin.
  - Added `GET /api/v1/education/teacher/gradebook/export` streaming RFC-4180 CSV with formula-injection sanitization (`'` prefix on leading `=`, `+`, `-`, `@`, `\t`, `\r`).
- **Frontend Wiring (`src/services/educationService.ts`, `TeacherAnalyticsPage.tsx`, `TeacherStudentsPage.tsx`, `TeacherDashboardPage.tsx`)**:
  - Wired real roster, analytics, and CSV export into the Teacher Dashboard's `Student Roster` and `Psychometrics & Analytics` tabs.

## Verification
- Backend integration suite (`services/chemistry/tests/integration/test_teacher_analytics_api.py`)
- Frontend Vitest suite (`src/services/educationService.test.ts`), `npx tsc --noEmit`, `npm run build`, and `pytest --cov=services/chemistry/app --cov-fail-under=80`
