# 09. Before / After Visual Comparison

## Before (V1)
- Public Chat ID used the `nx_chat_` prefix (`nx_chat_7Qm4vK9xP2rL8aW3cF6hZg`).
- User messages only exposed a subtle text `Edit` link on hover, with no `Copy` or `Share` actions and no dedicated mobile `...` menu.
- Editing a user prompt appended a duplicate turn via `handleSubmitPrompt` instead of replacing the prompt and truncating stale assistant replies.

## After (V2)
- **Conversation Header**: Quiet UUID v4 `Chat ID` (`d825b607-ecab-45ac-97f4-5f9a9abf686d`) inside a Vayu UI `Badge` with single-line `whitespace-nowrap` mobile layout and Vayu UI `Tooltip` (`"Copy conversation ID"` / `"Copied"`).
- **Desktop User Message Toolbar**: Hover/focus-revealed `Copy`, `Share`, and `Edit` icon buttons with Vayu UI `Tooltip`s (`v2-after-desktop-1440-dark.png`, `v2-after-desktop-1440-light.png`).
- **Mobile User Message Menu**: Compact `...` button opening a clean glass menu (`Copy`, `Share`, `Edit`) that dismisses on outside tap or `Escape` (`v2-after-mobile-390-dark.png`, `v2-after-mobile-390-light.png`).
- **In-Place Edit & Resend**: Updates the original user message in place, discards stale assistant responses, preserves `publicChatId` and `selectedTool`, and avoids duplicate conversations.
