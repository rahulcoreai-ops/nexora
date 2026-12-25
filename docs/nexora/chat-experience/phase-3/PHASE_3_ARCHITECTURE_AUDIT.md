# Phase 3 — Architecture Audit

## 1. Existing Architecture & Reusable Assets
- **Frontend Chat Workspace**: `DashboardWorkspaceApp`, `DashboardConversationView`, `ConversationThread`, `ConversationMessage`, `DashboardComposer`, `GenerativeResponseRenderer`, `ThinkingPanel`, `ToolExecutionCard`, `SourceCitations`, `ApprovalCard`, `ImageGenerationPanel`, `RightContextualPanel`, `GenerationErrorState`, `StreamingCursor`, `ChatScrollNavigation`.
- **State & Contracts**: `DemoUserProvider` (`localStorage` key `nexora.demo.state.v1`), `GenerativeMessagePayload`, `WorkflowStatus`, `ChatMessage`, `DASHBOARD_MODELS`, UUID v4 `publicChatId` routing (`/dashboard/chat/{uuid}`).
- **Server Auth**: `getServerSession()` in `src/lib/auth/session-cookie.ts` (already used by `/api/dashboard/conversations`).

## 2. Integration Gaps
1. **No `src/lib/ai/` Infrastructure**: No provider abstraction, registry, context window manager, tool-calling engine, approval store, or SSRF/security layer exists.
2. **No `src/app/api/ai/` Gateway**: No `/api/ai/chat`, `/api/ai/image`, `/api/ai/approve`, or `/api/ai/status` endpoints exist.
3. **Provider Credentials Not Configured**: `.env.local` currently contains only `AUTH_SESSION_SECRET` and `NEXORA_DEMO_USER_PASSWORD`. No `OPENAI_API_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, or web-search provider key (`TAVILY_API_KEY` / `BRAVE_SEARCH_API_KEY`) is configured.
4. **Demo vs. Live Mode Separation**: `DashboardWorkspaceApp` currently runs `mock-chat-engine.ts` directly without an explicit `Demo Mode` vs. `Live AI Mode` toggle or live SSE stream consumer.

## 3. Risks & Controls
- **No Fabricated Live Responses**: When `Live AI Mode` is selected without configured provider credentials, `/api/ai/chat` must return a structured `503 PROVIDER_NOT_CONFIGURED` error and the UI must display an actionable setup/configuration notice via `GenerationErrorState` — never silently falling back to mock responses.
- **No Unnecessary Dependencies**: Use native `fetch` against OpenAI-compatible Chat Completions / Images APIs, Gemini REST API, and Tavily Search API with strict Zod-like runtime validation, `AbortController`, and SSE (`text/event-stream`).

## 4. Implementation Sequence
1. `src/lib/ai/`: Provider interfaces, provider/model registries, OpenAI-compatible / Gemini / Tavily adapters, context window manager, tool registry + SSRF/permission guards, approval store, security & rate-limit helpers.
2. `src/app/api/ai/`: `status/route.ts`, `chat/route.ts` (SSE streaming + tool calling + abort), `image/route.ts`, `approve/route.ts`.
3. Frontend Integration: Explicit `Demo Mode` / `Live AI Mode` selector in `DashboardHeader`, live SSE consumer in `DashboardWorkspaceApp` (`AbortController`, `GenerationErrorState`, `ToolExecutionCard`, `SourceCitations`, `ApprovalCard`, `ImageGenerationPanel`).
4. Mocked-provider Vitest suite, `lint`, `typecheck`, `build`, E2E, 9-viewport QA, and 17 Phase 3 reports.
