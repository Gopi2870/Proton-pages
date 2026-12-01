# PR #14: Student Chemistry Quiz Engine, Persistent Domain Mastery & Achievements

## Problem Statement
Previously, `QuizView.tsx` only served a single static quiz (`QUIZ_ASSESSMENT_DATA`), tracked score solely in ephemeral component state, and popped up a stub `alert(...)` on submission. Likewise, `StudentProgressPage.tsx` displayed hardcoded static GPA and mastery percentages unrelated to real learner activity.

## Implementation Details
- **Database Persistence (`services/chemistry/app/db/models/assessment.py`)**:
  - Added `QuizAttempt` (recording per-user submission scores, points, elapsed time, and serialized answer selections), `DomainMastery` (per-user/domain rolling average mastery percentage and status labels), and `UserAchievement` (idempotent badge unlocks and XP rewards).
  - Registered new models in `services/chemistry/app/db/models/__init__.py`.
- **Quiz & Grading Engine (`services/chemistry/app/services/quiz_service.py`)**:
  - Added a 5-domain, 26-question chemistry assessment catalog covering Organic Reaction Mechanisms (`CHEM 204`), Thermodynamics & Kinetics (`CHEM 331`), Acid-Base & Equilibrium (`CHEM 102`), Spectroscopic Structure Elucidation (`CHEM 245`), and Inorganic & Quantum Chemistry (`CHEM 351`), with every assessment normalized to 100 points.
  - Answer keys and option rationales are withheld on quiz retrieval (`GET /api/v1/education/quizzes/{quiz_id}`) and evaluated authoritatively server-side on `POST /check` and `POST /submit`.
  - Implemented 8 deterministic chemistry achievement badges and adaptive weak-domain quiz recommendations.
- **API & Frontend Wiring**:
  - Added FastAPI router `services/chemistry/app/api/v1/endpoints/quizzes.py` mounted under `/api/v1/education`.
  - Built `src/services/quizService.ts` with snake_case-to-camelCase mapping and deterministic offline fallback.
  - Updated `src/components/assessments/QuizView.tsx` with domain quiz switcher tabs, live formative rationale checking, and inline graded assessment result summaries.
  - Updated `src/pages/StudentProgressPage.tsx` to render live mastery bars, GPA/XP stats, recent graded attempts, and badge unlock states.

## Verification
- Backend unit & integration tests: `services/chemistry/tests/unit/test_quiz_service.py`, `services/chemistry/tests/integration/test_quiz_api.py`
- Frontend Vitest suite: `src/services/quizService.test.ts`
- Full `pytest` suite (`--cov=services/chemistry/app --cov-fail-under=80`), Vitest, `npx tsc --noEmit`, and `npm run build`
