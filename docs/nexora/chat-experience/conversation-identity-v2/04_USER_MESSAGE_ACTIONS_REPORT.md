# 04. User Message Actions Report

## Summary
Upgraded user messages in `src/components/dashboard/chat/conversation-message.tsx` with a ChatGPT-inspired hover/focus action toolbar on desktop and a compact `...` menu on mobile.

## Desktop Hover & Focus Toolbar (`hidden sm:flex`)
- Revealed on `group-hover` and `group-focus-within` with subtle opacity/translate transition (respecting `useReducedMotion()`).
- Actions wrapped in Vayu UI `Tooltip` (`position="bottom"`):
  - **Copy**: copies user message text and toggles check feedback (`"Copied"`).
  - **Share**: invokes `navigator.share({ title, text, url })` when supported, and falls back to `navigator.clipboard.writeText()` copying the prompt + private `/dashboard/chat/{uuid}` URL with `"Copied link & prompt"` feedback (never fabricating a public share link).
  - **Edit**: opens the inline prompt editor pre-filled with the message content.

## Mobile `...` Action Menu (`sm:hidden`)
- Compact `...` button (`data-testid="user-message-mobile-menu-btn-{id}"`, `aria-haspopup="menu"`, `aria-expanded`).
- Opens an elevated glass menu (`role="menu"`) with `Copy`, `Share`, and `Edit`.
- Dismisses on outside `pointerdown`, `Escape` key, or action selection.
