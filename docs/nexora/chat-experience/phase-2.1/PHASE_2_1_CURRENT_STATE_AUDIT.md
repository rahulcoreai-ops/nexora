# Phase 2.1 — Current State Audit

## Audited Files
- `src/components/dashboard/chat/conversation-thread.tsx`
- `src/components/dashboard/chat/markdown-renderer.tsx`
- `src/components/dashboard/chat/attachment-preview.tsx`
- `src/components/dashboard/dashboard-composer.tsx`
- `src/components/dashboard/chat/right-contextual-panel.tsx`
- `src/components/dashboard/chat/artifact-panel.tsx`
- `src/components/dashboard/dashboard-workspace-app.tsx`

## Findings
1. **Scroll Navigation**: `conversation-thread.tsx` currently has only a single `Latest` button (`showScrollBottom`) and an `useEffect` that force-scrolls whenever `isGenerating` is `true` (`if (distanceFromBottom < 140 || isGenerating) el.scrollTop = el.scrollHeight`), interrupting users who scroll up during streaming. No Scroll-to-Top button or unread assistant message indicator exists.
2. **Streaming UX**: `MarkdownRenderer` passes `isAnimating={isStreaming}` to Streamdown, but lacks a subtle streaming cursor indicator and explicit generation error/recovery surface.
3. **Attachment Experience**: `dashboard-composer.tsx` supports `<input type="file" multiple>`, but lacks drag-and-drop, file size limit validation, unsupported file feedback, attachment status (`pending`/`ready`/`failed`), and image lightbox preview.
4. **Error & Retry Recovery**: `dashboard-workspace-app.tsx` handles `stopped` status, but lacks a dedicated `GenerationErrorState` component for failed/empty/cancelled responses with contextual `Retry` that avoids duplicate assistant messages.
5. **Keyboard Shortcuts**: `Escape` closes menus/modals, `Enter`/`Shift+Enter` submits/newlines; global workspace shortcuts (New Chat, Focus Composer, Search) need safe input-conflict-free wiring.
