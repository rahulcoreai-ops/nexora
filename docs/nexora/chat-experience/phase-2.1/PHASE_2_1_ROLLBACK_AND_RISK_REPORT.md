# Phase 2.1 — Rollback and Risk Report

- **Modular Isolation**: `chat-scroll-navigation.tsx`, `streaming-cursor.tsx`, and `generation-error-state.tsx` are self-contained UI primitives with zero coupling to `demo-dataset.json` or `localStorage` schemas.
- **E2E #18 Root-Cause Note**: `e2e/landing.spec.ts:532` (`workspace-showcase-app` `data-demo-status="idle"` vs `"playing"`) is a pre-existing `IntersectionObserver` timing race on the frozen landing page (`domcontentloaded` + `scrollIntoViewIfNeeded()`), unrelated to Dashboard Phase 2.1 changes.
