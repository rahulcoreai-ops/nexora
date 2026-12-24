# Phase 6 — Accessibility & Resilience Report (Checkpoint F)

**Status:** **PASS**

- **Accessibility:** Keyboard navigation, `Escape` dismissal on `NEXORA Assistant` & `WorkspaceSearchDialog`, `:focus-visible` outlines, `aria-label` / `aria-expanded` / `role="dialog"` semantics, and `aria-hidden="true"` on decorative River/Globe containers verified.
- **Reduced Motion:** `prefers-reduced-motion: reduce` renders `reduced-static` (`0` canvases, Three.js skipped), disables Globe/River wake, and completes Workspace/Academy demos immediately.
- **Resilience:** `webglcontextlost` falls back to `canvas-2d` (`data-river-engine="canvas-2d"`), `TAB_HIDDEN` switches R3F `frameloop` to `"demand"`, pointer leave decays wake smoothly (`exp(-dt * 3.1)`), and unmount disposes all GPU resources and listeners.
