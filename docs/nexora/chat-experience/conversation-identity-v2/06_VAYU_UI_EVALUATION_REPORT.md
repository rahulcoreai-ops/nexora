# 06. Vayu UI Evaluation Report

## Registry Evaluation
Evaluated adding Vayu UI's `popover` component via:
```bash
npx -y vayu-ui-cli@latest add popover --dry-run -y
```
The dry-run showed it would install 14 files, including a duplicate `Button` primitive (`6` files) alongside `src/components/ui/button.tsx`, `Popover` (`6` files), and `2` hooks.

## Decision
- **Kept existing Vayu UI components** (`Tooltip`, `Badge`, `Alert`, `Skeleton` under `src/ui/components/`).
- **Avoided duplicate primitives** by skipping `vayu-ui-cli add popover` and implementing a lightweight, accessible, self-contained mobile `...` `role="menu"` dropdown in `ConversationMessage` with outside-tap and `Escape` dismissal.
- **Used Vayu UI `Tooltip` (`@/ui/components/Tooltip`)** across both the conversation header (`Copy conversation ID`) and the desktop user message hover toolbar (`Copy`, `Share`, `Edit`).
