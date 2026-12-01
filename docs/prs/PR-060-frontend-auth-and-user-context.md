# Pull Request: Frontend Authentication, AuthContext, Role-Aware Portals & Live Profile

**Branch**: `feat/frontend-auth-and-user-context` → `main`  
**Type**: Feature

---

## Problem Being Solved

Previously, the frontend hardcoded a static `CURRENT_USER` (`Elena Rostova`) in `App.tsx`, `AppLayout.tsx`, and `ProfilePage.tsx` with no Login/Registration UI, no session hydration against `/api/v1/auth/*`, and unrestricted sidebar/route rendering of Teacher and Institution Admin portals.

---

## Implementation Details

- **Authentication Client & Validation ([`src/services/authService.ts`](../../src/services/authService.ts), [`src/types/auth.ts`](../../src/types/auth.ts))**:
  - Added typed `login`, `register`, `getMe`, and `logout` client methods integrating with `/api/v1/auth/*` and `tokenStorage`.
  - Enforced strict error propagation (`ApiError`) on invalid credentials, rate limits, or validation failures—never mocking failed logins.
  - Added client-side registration validation matching backend constraints (`student` and `researcher` self-registration only) and role helper functions (`canAccessTeacherPortal`, `canAccessAdminPortal`, `getRoleDisplayLabel`, `toUserProfile`).
- **Global Session Context ([`src/contexts/AuthContext.tsx`](../../src/contexts/AuthContext.tsx), [`src/main.tsx`](../../src/main.tsx))**:
  - Wrapped root application in `AuthProvider`, hydrating persistent sessions via `/api/v1/auth/me` on mount and falling back cleanly to Guest Explorer mode when unauthenticated.
- **Auth Modal & Role-Based Portal Guards ([`src/components/auth/AuthModal.tsx`](../../src/components/auth/AuthModal.tsx), [`src/components/auth/RoleGuard.tsx`](../../src/components/auth/RoleGuard.tsx))**:
  - Built Parchment & Copper themed Sign In / Create Account modal with password visibility toggle, strength indicator, and explicit academic role notice.
  - Guarded `teacher-portal` (`teacher`, `instructor`, `admin`) and `institution-portal` (`admin`) routes in [`src/App.tsx`](../../src/App.tsx) via `<RoleGuard>`.
- **Role-Aware Navigation & Live Academic Profile ([`src/components/layout/Sidebar.tsx`](../../src/components/layout/Sidebar.tsx), [`src/components/layout/Header.tsx`](../../src/components/layout/Header.tsx), [`src/pages/ProfilePage.tsx`](../../src/pages/ProfilePage.tsx), [`src/pages/DashboardPage.tsx`](../../src/pages/DashboardPage.tsx))**:
  - Updated `Sidebar` and `Header` with live Sign In / Sign Out controls, role-aware portal filtering/badging, and Academic Profile navigation (`profile` route).
  - Replaced static mock data in `ProfilePage` with live authenticated user metadata, real bookmark/experiment counts, session verification, and portal access summaries.

---

## Testing & Verification Performed

- **Frontend Vitest (`npm test -- --run`)**: Added [`src/services/authService.test.ts`](../../src/services/authService.test.ts) covering token persistence, credential rejection, validation, `getMe` session hydration/eviction, offline logout, and RBAC permission helpers.
- **TypeScript (`npx tsc --noEmit`) & Production Build (`npm run build`)**: Clean compilation and bundle output.
