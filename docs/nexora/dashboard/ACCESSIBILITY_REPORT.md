# NEXORA Customer Dashboard — Accessibility Report

- **Landmarks & Semantics:** Uses `<aside>`, `<header>`, `<main>`, `role="menu"`, `role="menuitem"`, `aria-expanded`, `aria-haspopup="menu"`, and explicit `aria-label`s on icon-only controls (`Close sidebar`, `Attach file`, `Send message`, `Notifications`, `Open account menu`).
- **Keyboard Navigation:** `Enter` sends in composer (`Shift+Enter` newline); `Escape` dismisses `ProfileDropdown` and restores focus to the avatar button; all feature cards, suggestions, and sidebar actions have `:focus-visible` outlines.
- **Reduced Motion:** `useReducedMotion()` collapses entrance, drawer, and dropdown animations to `{ duration: 0 }` when `prefers-reduced-motion: reduce` is enabled.
