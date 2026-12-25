# Phase 2.1.2 — Current State Audit

Audited all 4 reported runtime/build issues against the live codebase:
1. **Error A (`@/components/ui/tooltip`)**: Confirmed `Tooltip` lives at `@/ui/components/Tooltip` (`src/ui/components/Tooltip/Tooltip.tsx`) and all consumers (`conversation-message.tsx`, `conversation-thread.tsx`) already resolve to it (`0` broken imports).
2. **Error B (Sidebar Hydration Mismatch)**: Reproduced root cause in `src/lib/demo/demo-user-context.tsx`:
   - `useState` initializer synchronously read `window.localStorage` during initial client render, causing mismatch when `localStorage` held another user's or modified conversation list (e.g. `Design system token audit` vs SSR `How to build an AI SaaS platform`).
   - `buildDefaultOverlay` called `Date.now()`, producing non-deterministic timestamps between SSR and client.
3. **Error C (React Hook Dependency Array Size Changed)**: Verified `ConversationThread` (`conversation-thread.tsx`) has fixed-length dependency arrays on every `useEffect`/`useCallback` and is keyed on `conversation.id` in `DashboardConversationView`.
4. **Error D (`Encountered a script tag while rendering React component.`)**: Traced to `next-themes` `ThemeProvider` rendering an inline `<script>` tag to prevent dark/light FOUC during SSR; verified untrusted `<script>` tags inside `MarkdownRenderer` (`Streamdown`) are never rendered or executed.
