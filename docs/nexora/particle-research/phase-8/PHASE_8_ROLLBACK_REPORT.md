# Phase 8 — Rollback Report

**Modified Production Files (Phase 8):**
1. `src/app/globals.css`:
   - Removed `.nx-footer-newsletter-panel` from the `@supports (backdrop-filter: blur(1px))` block (kept `.nx-footer-glass`).
   - Replaced `.nx-chatbot-panel` with `.nx-chatbot-header` (`backdrop-filter: blur(12px) saturate(125%)`).
2. `src/components/chatbot/chatbot-panel.tsx`:
   - Added `nx-chatbot-header` class to `<header>`.

**Rollback:** Revert those 2 small edits in `globals.css` and `chatbot-panel.tsx`; zero shader, R3F, or test files were altered in Phase 8.
