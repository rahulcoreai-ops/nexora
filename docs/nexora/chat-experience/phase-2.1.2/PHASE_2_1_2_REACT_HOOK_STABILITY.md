# Phase 2.1.2 — React Hook Stability

- Inspected all `useEffect`, `useMemo`, and `useCallback` hooks in `ConversationThread` (`src/components/dashboard/chat/conversation-thread.tsx`) and `DashboardWorkspaceApp` (`src/components/dashboard/dashboard-workspace-app.tsx`).
- Every hook uses a fixed-length dependency array on every render.
- `DashboardConversationView` keys `<ConversationThread key={props.conversation.id} {...props} />` so conversation switches reset scroll/unread state cleanly without synchronous `setState` in effects.
- Added regression test in `src/tests/phase2-1-2-stability.test.tsx` verifying zero `"change in the order of Hooks"` warnings when switching conversations.
