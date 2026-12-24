# PHASE 2 — USAGE AND CREDITS REPORT

## 1. Derived Usage Metrics
Defined in `src/lib/dashboard/mock-data/demo-usage.ts` and surfaced in both the sidebar `AI Usage` card and `/dashboard/usage`:

- **Used Credits:** `2,450`
- **Monthly Limit:** `10,000` (`Free Explorer`)
- **Remaining Credits:** `7,550`
- **Percentage Used:** `24.5%` (displayed rounded as `25%` in the compact sidebar progress ring)
- **Total Prompts:** `86`
- **Total Conversations:** `18`
- **Daily Average:** `350` credits/day
- **Breakdown:** 7-day usage history (`DemoUsageSummary`)

## 2. Verification
- Unit tests in `src/tests/dashboard.test.tsx` verify exact derived figures (`2450`, `7550`, `24.5%`, `86`, `18`, `350`).
- Playwright E2E Test 28 verifies `"2,450 / 10,000 credits"` in the sidebar and `"2,450 / 10,000"` on `/dashboard/usage`.
