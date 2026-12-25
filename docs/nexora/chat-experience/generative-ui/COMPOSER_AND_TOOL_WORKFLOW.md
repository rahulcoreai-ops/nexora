# 05. Composer and Tool Workflow

## Persistent Per-Conversation Tool Selection
- `DashboardComposer` (`src/components/dashboard/dashboard-composer.tsx`) preserves `selectedToolId` per conversation via `DemoUserProvider` (`getConversationTool` / `setConversationTool`).
- Selected tool appears as an active pill above/inside the composer, shows a checkmark (`aria-checked="true"`) in the Tools menu, persists across messages and reloads, resets on New Chat, and remains isolated per conversation.
- Submitting a prompt executes the 5-step flow:
  1. Immediate user message display with preserved tool & attachment metadata.
  2. State-driven `ThinkingPanel` activity (`Understanding request` → tool-specific step → `Preparing response` → `Completed`).
  3. `ToolExecutionCard` chip showing the active tool and `Demo` / `Completed` status.
  4. Tool-specific generative UI output (`SourceCitations`, `TaskPlan`, `DiffTable`, `ApprovalCard`, `RecordsTable`, `ContextCards`, `InsightCards`, `RecommendationCards`, or `ImageGenerationPanel`).
  5. Contextual `MessageActions` (`Copy`, `Regenerate`, `Helpful`, `Not helpful`, `Export .md`, `Open Artifact`) and `FollowUpSuggestions`.
