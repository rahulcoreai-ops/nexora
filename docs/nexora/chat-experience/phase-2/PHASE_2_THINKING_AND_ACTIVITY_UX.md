# Phase 2 — Thinking and Activity UX

## Coherent Activity Pipeline
- **`ThinkingPanel`** (`thinking-panel.tsx`): Concise user-facing steps (`Understanding request`, `Reading files`, `Searching`, `Running a tool`, `Analyzing data`, `Preparing response`), auto-collapsing upon `Completed` / `Failed` while supporting manual toggle and `useReducedMotion()`.
- **`ToolExecutionCard`** (`thinking/tool-execution-card.tsx`): Compact tool status chip with `Demo` badge and state indicator (`Running`, `Completed`, `Failed`, `Cancelled`).
- **`TaskPlan`** (`thinking/task-plan.tsx`): Collapsible milestone checklist for multi-step workflows (`3/3` completion count).
- Private internal chain-of-thought is never exposed.
