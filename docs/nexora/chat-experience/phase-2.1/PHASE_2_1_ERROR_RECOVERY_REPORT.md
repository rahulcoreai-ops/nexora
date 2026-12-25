# Phase 2.1 — Error Recovery Report

## `GenerationErrorState` (`src/components/dashboard/chat/generation-error-state.tsx`)
- Handles `failed`, `cancelled` (`stopped`), and `empty` assistant message states with human-readable descriptions and a contextual `Retry` button (`data-testid="generation-retry-btn"`).
- Wired `onRegenerate` in `ConversationThread` to `onEditUserPrompt(lastUserMessage.id, lastUserMessage.content)` so retrying or regenerating replaces the stale/failed assistant response in place, preserving the original user prompt, `publicChatId`, and `selectedTool` without creating duplicate assistant messages.
