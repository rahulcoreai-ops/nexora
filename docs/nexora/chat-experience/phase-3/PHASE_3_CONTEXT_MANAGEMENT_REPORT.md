# Phase 3 — Context Management Report

- **`src/lib/ai/context-manager.ts`**: `buildModelContext()` estimates tokens (~4 chars/token + 4 overhead), enforces `contextWindowTokens - maxOutputTokens` budget, keeps `DEFAULT_NEXORA_SYSTEM_PROMPT` + most recent turns (up to `MAX_HISTORY_MESSAGES = 24`), and truncates individual messages to `MAX_PROMPT_CHARS = 16,000`.
- **Persistence Boundary**: Client-side `localStorage` (`nexora.demo.state.v1`) remains in place for conversation history; server-side database persistence for conversation messages is deferred to Phase 4.
