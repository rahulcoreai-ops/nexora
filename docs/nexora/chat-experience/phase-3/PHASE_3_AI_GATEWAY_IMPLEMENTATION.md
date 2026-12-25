# Phase 3 — AI Gateway Implementation

Implemented server-side API routes under `src/app/api/ai/` and `src/lib/ai/ai-gateway.ts`:
- `GET /api/ai/status`: Returns non-secret provider capability booleans (`hasLiveLlm`, `hasLiveImage`, `hasLiveSearch`) and setup hints.
- `POST /api/ai/chat`: Authenticates via `getServerSession()`, validates prompt length (`<= 16,000` chars), checks rate limit (`30/min` per user), checks provider configuration (returns `503 PROVIDER_NOT_CONFIGURED` if missing — never fakes live responses), executes server-side tools, and streams `text/event-stream` SSE events with `AbortController` + 45s timeout.
- `POST /api/ai/image`: Authenticates, rate-limits (`10/min`), validates prompt, and calls `openAICompatibleAdapter.generateImages` (or `503 PROVIDER_NOT_CONFIGURED`).
- `POST /api/ai/approve`: Authenticates and resolves server-side `ApprovalRequest` decisions (`approve` / `cancel`).
