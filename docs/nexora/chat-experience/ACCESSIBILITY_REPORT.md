# ACCESSIBILITY REPORT

## 1. Keyboard & Semantic Controls
- `DashboardComposer`: `Enter` sends, `Shift+Enter` inserts newline, explicit `aria-label="Message NEXORA"`, `aria-expanded` on `Tools` / `Options` / `Model` menus, `aria-pressed` on Voice preview and Helpful/Not helpful buttons.
- `ThinkingPanel`: Button toggle with `aria-expanded` and visible focus ring (`focus-visible:outline-nx-accent`).
- `ArtifactPanel` & `ImageGenerationPanel`: Landmark `<aside>` / `<section>` with explicit `aria-label` and close buttons.
- **Reduced Motion:** `useReducedMotion()` disables entrance/collapse animations and bypasses word-by-word streaming delays.
