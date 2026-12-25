# ARTIFACT AND THINKING UI REPORT

## 1. ThinkingPanel (`src/components/dashboard/chat/thinking-panel.tsx`)
- Uses `userToggled` + `!isTerminal` so active streaming shows live step progress and automatically collapses into a quiet `Completed · 0.32s` bar once finished (unless manually expanded by the user).

## 2. RightContextualPanel (`src/components/dashboard/chat/right-contextual-panel.tsx`)
- Unites **Thinking & Activity** and **Artifact Preview** (`Code`, `Document`, `Table`, `Chart`, `Diagram`, `Image`) in a collapsible desktop side panel (`lg:w-[360px] xl:w-[410px]`) and full-screen mobile sheet.
- Supports `Expand` (full-screen dialog), `Copy`, `Download`, and `Close`, synchronized with the active conversation.
