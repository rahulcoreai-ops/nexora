# PROMPT SUBMISSION FLOW

## 1. Execution Sequence (`DashboardWorkspaceApp` + `mock-chat-engine.ts`)
1. Validate non-empty prompt (`DashboardComposer`).
2. Capture `selectedToolId` and `selectedModelId`.
3. Add user message immediately via `DemoUserProvider` (`createDemoConversation` or `sendDemoMessage`).
4. Snapshot `selectedTool` onto the newly created conversation (when starting from New Chat).
5. Start the mock task state machine (`Understanding request` → tool-specific step → `Preparing response` → `Completed`).
6. Update `RightContextualPanel` (`Thinking & Activity`) and inline `ThinkingPanel`.
7. Stream formatted `Streamdown` Markdown response (or render immediately under `prefers-reduced-motion`).
8. Attach tool-specific artifact (`code`, `document`, `table`, `chart`, `image`) and open `RightContextualPanel`.
9. Persist conversation and tool state in `localStorage`.
10. Keep `selectedToolId` active for subsequent messages; `Stop` cancels the stream timer cleanly; `Shift+Enter` inserts a newline.
