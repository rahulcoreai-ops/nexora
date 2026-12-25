# Phase 2 — Current State Audit

## 1. Audited Surface
- `src/components/dashboard/chat/mock-chat-engine.ts`
- `src/components/dashboard/chat/chat-types.ts`
- `src/components/dashboard/chat/conversation-message.tsx`
- `src/components/dashboard/chat/conversation-thread.tsx`
- `src/components/dashboard/chat/thinking-panel.tsx`
- `src/components/dashboard/chat/follow-up-suggestions.tsx`
- `src/components/dashboard/chat/generative/` & `thinking/` & `research/`

## 2. Verified Gaps Before Phase 2
1. **Generic Default Responses**: Prompts without an explicit tool (e.g., `"What is your name?"`, `"What is React?"`, `"Explain climate change"`) fell into a single fallback template containing `"Key Point"`, `"Next Step"`, and `"Frontend Demo Mode: Simulated response"` in every reply, plus generic `RecommendationCards` even on simple factual questions.
2. **No Explicit Intent Classifier**: Intent detection was limited to a single greeting regex (`isGreeting`). Natural conversational questions, educational queries, document briefs, logo/image requests, CSV/data analysis, AI trends/research, and TypeScript code requests without manually toggling a tool were not differentiated.
3. **Inline Rendering in `ConversationMessage`**: Generative UI components (`TaskPlan`, `SourceCitations`, `ApprovalCard`, `DiffTable`, `RecordsTable`, `ContextCards`, `InsightCards`, `RecommendationCards`) were rendered directly inside `ConversationMessage` rather than through a centralized, payload-validated `GenerativeResponseRenderer`.
4. **RecordsTable Sorting**: `RecordsTable` rendered static rows without interactive column sorting or explicit empty-state handling.
5. **Follow-Up Intelligence**: Follow-ups were generic for non-tool prompts instead of being tailored to the classified intent (e.g. React hooks/Vue comparison after a React explanation, financial forecast/pitch deck after a business plan).
