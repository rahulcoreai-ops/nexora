# 06. Thinking and Agent Activity

## Components
- **`ThinkingPanel`** (`src/components/dashboard/chat/thinking-panel.tsx`): Collapsible reasoning disclosure showing current `ThinkingActivityState`, elapsed duration, and individual step statuses (`pending`, `active`, `completed`, `failed`), auto-collapsing when terminal unless toggled by the user.
- **`ToolExecutionCard`** (`src/components/dashboard/chat/thinking/tool-execution-card.tsx`): Compact status chip displaying tool label, action text (`Searching (Demo Preview)`, `Researching (Demo Preview)`, `Preparing code artifact`, `Reading files`, `Drafting document`, `Preparing image`), `Demo` badge, and completion state.
- **`TaskPlan`** (`src/components/dashboard/chat/thinking/task-plan.tsx`): Collapsible multi-step plan card with completion ratio (`3/3`) and per-item status indicators.
