# PHASE 2 — PROJECTS AND LEARNING DATA REPORT

## 1. Customer Sub-Route Datasets
All customer sub-routes under `/dashboard/[section]` (`src/app/dashboard/[section]/page.tsx`) consume deterministic Phase 2 datasets:

- **Projects (`demo-projects.ts`):** `DEMO_PROJECTS` with **5** realistic customer projects, including `Geospatial Research Assistant` (verified in E2E on `/dashboard/projects`).
- **Academy & Learning (`demo-learning.ts`):** `DEMO_LEARNING_SUMMARY` with **3** enrolled courses, **12/24** lessons completed, **18.5** hours learned, and a **5**-day learning streak.
- **Achievements (`demo-achievements.ts`):** `DEMO_ACHIEVEMENTS` with **6** customer achievements.
- **Notifications (`demo-notifications.ts` & `/api/dashboard/notifications`):** **8** notifications with live unread count badge in `dashboard-header.tsx` and click-to-mark-read `PATCH` support.
- **Profile (`demo-user.ts`):** `DEMO_CUSTOMER_PROFILE` with dynamically calculated `calculateProfileCompletion()`.

## 2. Scope Boundary
No admin metrics, admin panels, or cross-tenant analytics are included in any sub-route.
