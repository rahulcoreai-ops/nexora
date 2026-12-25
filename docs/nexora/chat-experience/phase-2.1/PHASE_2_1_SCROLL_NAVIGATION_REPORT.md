# Phase 2.1 — Scroll Navigation Report

## `ChatScrollNavigation` (`src/components/dashboard/chat/chat-scroll-navigation.tsx`) & `ConversationThread`
- **Scroll to Top**: Appears when `scrollTop > 180` with `size-10` circular touch target and `ArrowUp` icon; hidden when at top.
- **Scroll to Latest**: Appears when `distanceFromBottom > 120` with `ArrowDown` icon; hidden when near bottom.
- **Unread Assistant Indicator**: Counts new assistant messages arriving while `isNearBottomRef.current` is `false` (never counting user messages), displays `New message` / `{count} new messages` pill, and clears on jump/scroll to bottom.
- **Streaming-Aware**: Follows streaming output only when `isNearBottomRef.current` is `true`; upward user scroll disables forced auto-scrolling without interrupting reading.
- **Performance & Motion**: Single scroll container, `requestAnimationFrame`-throttled scroll listener with ref tracking, `key={conversation.id}` reset on conversation switch, and `useReducedMotion()` (`"auto"` vs `"smooth"`).
