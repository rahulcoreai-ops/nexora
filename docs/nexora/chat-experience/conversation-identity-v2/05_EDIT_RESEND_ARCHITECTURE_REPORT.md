# 05. Edit & Resend Architecture Report

## Summary
Implemented true in-place user prompt editing and response regeneration without creating duplicate conversations or retaining stale assistant replies.

## Architecture
1. **`DemoUserContext.editDemoUserMessage` (`src/lib/demo/demo-user-context.tsx`)**:
   - Locates the target conversation for `activeUserId` and the target user message index (`msgIndex`).
   - Slices `messages.slice(0, msgIndex)` to preserve earlier turns and discard all stale messages after the edited prompt.
   - Replaces the user message in place (preserving its `id`, updating `content`, `createdAt`, `modelId`) and appends a fresh assistant placeholder.
   - Updates `activeOverlay` via `updateActiveOverlay` and returns the updated `ConversationRecord` synchronously so streaming begins immediately.
2. **`DashboardWorkspaceApp.handleEditUserPrompt` (`src/components/dashboard/dashboard-workspace-app.tsx`)**:
   - Calls `editDemoUserMessage(activeConversation.id, messageId, clean, selectedModelId)`.
   - Triggers `runMockStreamForAssistant` for the newly appended assistant message while preserving `activeConversation.publicChatId`, `selectedToolId`, and `selectedModelId`.
3. **Inline Editor UX (`src/components/dashboard/chat/conversation-message.tsx`)**:
   - Auto-focused `<textarea>` supporting `Enter` to Save & Resend, `Shift+Enter` for newline, `Escape` or `Cancel` to restore the original prompt, and `Save & Resend` button.
