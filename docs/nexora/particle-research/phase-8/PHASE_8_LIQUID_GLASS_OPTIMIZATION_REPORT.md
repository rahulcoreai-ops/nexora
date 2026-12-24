# Phase 8 — Liquid Glass Optimization Report (Checkpoint C)

1. **Footer Nested Blur Removal (`src/app/globals.css:969-974`):**
   - Removed `backdrop-filter: blur(12px) saturate(125%)` from the inner `.nx-footer-newsletter-panel` while **preserving** `backdrop-filter: blur(12px) saturate(125%)` on the outer `.nx-footer-glass` container.
   - Rationale: `.nx-footer-newsletter-panel` is 78–86% opaque and sits inside an already-blurred `.nx-footer-glass` surface, so the inner blur was a redundant nested compositor pass.
2. **Chatbot Header-Scoped Blur (`src/app/globals.css`, `src/components/chatbot/chatbot-panel.tsx`):**
   - Moved `backdrop-filter: blur(12px) saturate(125%)` from the full `575×680` `.nx-chatbot-panel` onto `.nx-chatbot-header` (`575×72 px`), cutting the live backdrop-sampled area by **~90%** while keeping the `94–97%` translucent Obsidian/Ivory glass surface and specular borders intact.
