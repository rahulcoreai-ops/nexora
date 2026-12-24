# PHASE 2 — MOCK CONVERSATIONS REPORT

## 1. Conversation Dataset Summary
- Total pre-populated conversations: **18** (`src/lib/dashboard/mock-data/demo-conversations.ts`).
- Ownership: All 18 conversations are bound exclusively to `DEMO_CUSTOMER_ID` (`Rahul Karmakar`).

## 2. Chronological Grouping
Conversations are deterministically distributed across all four sidebar date groups:
- **Today** (e.g., `"How to build an AI SaaS platform"`, `"GIS and Remote Sensing learning plan"`, `"Website design inspiration"`)
- **Yesterday** (e.g., `"Understanding prompt engineering"`, `"Python for geospatial analysis"`, `"Building a startup business plan"`)
- **Previous 7 Days** (e.g., `"React and Next.js architecture"`, `"Geography study notes"`, `"Creating a product launch strategy"`, `"Brand identity brainstorming"`)
- **Older**

## 3. Interactive Verification
- Unit tests (`src/tests/dashboard.test.tsx`) verify 18 conversations exist across all 4 date groups.
- E2E Test 28 (`e2e/landing.spec.ts`) signs in as `rahul.coreai@gmail.com`, verifies `Today`, `Yesterday`, and `Previous 7 Days` in the sidebar, and opens `"How to build an AI SaaS platform"` inside `dashboard-conversation-view`.
- 9-viewport Dark/Light QA (`desktop-1728-dashboard-dark.png`, `desktop-1728-dashboard-light.png`) confirmed sidebar grouping and scroll rendering without overflow.
