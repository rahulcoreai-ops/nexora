# PHASE 4 — CUSTOMER ISOLATION REPORT

## 1. Adapter-Level Isolation
Every adapter function in `src/lib/demo/demo-data-adapter.ts` filters strictly by `userId` and returns `[]` or `null` for unknown user IDs.

## 2. Context & Overlay Isolation
- `DemoUserProvider` maintains independent `overlaysByUser[userId]` maps.
- Conversation mutations (`sendDemoMessage`, `renameDemoConversation`, `togglePinDemoConversation`, `archiveDemoConversation`, `deleteDemoConversation`) check `c.userId === activeUserId`.
- `sanitizeLocalDemoStorage()` strips any restored record whose `userId` does not match its overlay bucket key.

## 3. Verified Results
- `src/tests/dashboard.test.tsx` confirms Rahul sees only Rahul's 18 conversations, Alex sees only Alex's 5 conversations, switching users updates all counts immediately, and unknown user IDs return empty sets.
