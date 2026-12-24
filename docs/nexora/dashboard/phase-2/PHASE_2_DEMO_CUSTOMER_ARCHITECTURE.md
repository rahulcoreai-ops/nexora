# PHASE 2 — DEMO CUSTOMER ARCHITECTURE

## 1. Overview
Phase 2 implements a deterministic, isolated mock customer environment for **Rahul Karmakar** (`rahul.coreai@gmail.com`) inside the NEXORA Customer Dashboard (`/dashboard`, `/dashboard/chat/[id]`, `/dashboard/[section]`).

## 2. Module Layout
All Phase 2 mock data lives under `src/lib/dashboard/mock-data/` and is integrated into the server-side auth/dashboard stores and customer UI:

- `src/lib/dashboard/mock-data/demo-user.ts` — Demo customer identity (`DEMO_CUSTOMER_ID`, `role: "student"`, `emailVerified: true`, `planTier: "free"`, `Free Explorer` label) and `DEMO_CUSTOMER_PROFILE` + `calculateProfileCompletion()`.
- `src/lib/dashboard/mock-data/demo-conversations.ts` — 18 deterministic customer conversations grouped across `Today`, `Yesterday`, `Previous 7 Days`, and `Older`.
- `src/lib/dashboard/mock-data/demo-usage.ts` — Derived usage metrics (`2,450 / 10,000` credits, `7,550` remaining, `24.5%` used, `86` prompts, `18` conversations, `350` avg/day) and 7-day usage breakdown.
- `src/lib/dashboard/mock-data/demo-projects.ts` — 5 realistic customer projects (including `Geospatial Research Assistant`).
- `src/lib/dashboard/mock-data/demo-learning.ts` — 3 enrolled courses (`12/24` lessons, `18.5` hrs, `5`-day streak) in `DEMO_LEARNING_SUMMARY`.
- `src/lib/dashboard/mock-data/demo-achievements.ts` — 6 achievements (`DEMO_ACHIEVEMENTS`).
- `src/lib/dashboard/mock-data/demo-notifications.ts` — 8 customer notifications.
- `src/lib/dashboard/mock-data/index.ts` — Barrel export.

## 3. Store & Route Integration
- `src/lib/auth/store.ts` — Shares auth `Map` instances on `globalThis.__nexoraAuthStore`; provides `isDemoSeedAllowed()`, idempotent `seedDemoCustomerAccount()`, and auto-seed hook in `authenticateWithPassword()` for `rahul.coreai@gmail.com`.
- `src/lib/dashboard/store.ts` — Provides `isDemoDashboardSeedAllowed()`, idempotent `seedDemoDashboardData()`, `listUserNotifications()`, `markUserNotificationRead()`, and `ensureDemoSeededForUser()`.
- `src/app/api/dashboard/notifications/route.ts` — Authenticated `GET` and `PATCH` notifications endpoint scoped to `session.sub`.
- `src/components/dashboard/dashboard-header.tsx` & `src/components/dashboard/dashboard-workspace-app.tsx` — Live unread notification indicator and mark-as-read popover.
- `src/app/dashboard/[section]/page.tsx` — Renders demo projects, learning summary, achievements, profile completion, and 7-day usage breakdown.
- `src/components/auth/auth-modal-provider.tsx` — Automatically closes the landing `AuthModal` when client-side route navigation changes `pathname` (e.g., signing in from `/` to `/dashboard`).
