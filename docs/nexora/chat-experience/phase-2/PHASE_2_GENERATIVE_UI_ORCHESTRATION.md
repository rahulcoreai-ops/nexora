# Phase 2 — Generative UI Orchestration

## Centralized Orchestrator (`src/components/dashboard/chat/generative-response-renderer.tsx`)
Implemented `GenerativeResponseRenderer` to centralize all generative UI selection and payload validation:
- **Payload Validation**: Every section (`ToolExecutionCard`, `TaskPlan`, `SourceCitations`, `InsightCards`, `ContextCards`, `DiffTable`, `RecordsTable`, `ApprovalCard`, `RecommendationCards`) is guarded by non-empty payload checks.
- **Zero Empty/Duplicate Rendering**: Returns `null` when `generative` is `undefined` or all sub-payloads are empty.
- **Streaming Separation**: Renders `ToolExecutionCard` immediately during streaming and reveals structured cards (`TaskPlan`, `SourceCitations`, `DiffTable`, `ApprovalCard`, etc.) once streaming completes.
- **RecordsTable Sorting**: Upgraded `RecordsTable` in `generative-cards.tsx` with `aria-sort` column sorting and `"No records available."` empty state.
