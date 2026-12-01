# PR #15: Cognitive Study Planner, SM-2 Spaced Repetition Flashcards & Live Achievements

## Problem Statement
`StudyPlannerPage.tsx` and `AchievementsPage.tsx` previously rendered disconnected static sample data and were not registered in application navigation (`NavigationPath`, `App.tsx`, or `Sidebar.tsx`).

## Implementation Details
- **Persistence & SM-2 Engine**:
  - Created SQLAlchemy models `StudyPlanTask` and `FlashcardProgress` in `services/chemistry/app/db/models/study_planner.py` and exported them in `services/chemistry/app/db/models/__init__.py`.
  - Implemented authentic SuperMemo-2 (`compute_sm2_schedule`) scheduling in `services/chemistry/app/services/study_planner_service.py` along with a 10-card ACS chemistry flashcard deck and user-scoped task CRUD.
  - Added FastAPI routes in `services/chemistry/app/api/v1/endpoints/study_planner.py` mounted under `/api/v1/education/student` (`GET /study-plan`, `POST /study-plan/tasks`, `PATCH /study-plan/tasks/{task_id}`, `DELETE /study-plan/tasks/{task_id}`, `POST /flashcards/{card_id}/review`).
- **Frontend Wiring & Navigation**:
  - Built `src/services/studyPlannerService.ts` with typed mappers and fallback handling.
  - Wired `src/pages/StudyPlannerPage.tsx` for persistent task creation/completion/deletion and interactive SM-2 flashcard recall grading (`Again`, `Hard`, `Good`, `Easy`).
  - Wired `src/pages/AchievementsPage.tsx` to real `quizService` achievements/mastery telemetry with unlock filters.
  - Registered `'study-planner'` and `'achievements'` routes cleanly in `src/types/navigation.ts`, `src/App.tsx`, and `src/components/layout/Sidebar.tsx`.

## Verification
- Backend unit & integration suites (`test_study_planner_service.py`, `test_study_planner_api.py`)
- Frontend Vitest suite (`studyPlannerService.test.ts`)
- Full `pytest` with coverage (`>= 80%`), `npx tsc --noEmit`, `npm test -- --run`, and `npm run build`
