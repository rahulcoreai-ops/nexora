# 03. Conversation Header Report

## Summary
Refined the active conversation header in `src/components/dashboard/chat/conversation-thread.tsx` to display the UUID v4 `publicChatId` quietly and responsively.

## Implementation Details
- Uses Vayu UI `Badge` (`variant="muted"`, `size="sm"`) with `whitespace-nowrap` and `shrink-0` on the `Chat ID` label so mobile viewports (`360px`–`430px`) never wrap `Chat ID` onto two lines.
- Truncates the UUID cleanly on narrow screens (`max-w-[132px] truncate sm:max-w-[300px]`).
- Wraps the copy button (`data-testid="copy-chat-id-btn"`) in Vayu UI `Tooltip` with `"Copy conversation ID"` default text and `"Copied"` feedback after click.
- Passes `conversationPublicChatId` and `conversationTitle` down to `ConversationMessage` for privacy-preserving Share actions.
