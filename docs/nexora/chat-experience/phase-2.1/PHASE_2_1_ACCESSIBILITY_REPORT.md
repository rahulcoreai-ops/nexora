# Phase 2.1 — Accessibility Report

## Implemented Keyboard Shortcuts (`dashboard-workspace-app.tsx`)
- `Cmd/Ctrl + K`: Focus conversation search input.
- `/` (when not typing in an input/textarea/select): Focus composer (`Message NEXORA`).
- `Cmd/Ctrl + Shift + O` (when not typing in an input/textarea/select): Start New Chat.
- `Enter` / `Shift + Enter`: Submit prompt / insert newline.
- `Escape`: Dismiss menus, attachment lightbox, image lightbox, and expanded artifact modal.

All interactive controls expose `aria-label`, `aria-expanded` / `aria-sort`, and `focus-visible:outline-2 focus-visible:outline-nx-accent`.
