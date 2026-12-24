# Phase 5 — Responsive & Theme QA Report (Checkpoints G & H)

- **7 Viewports (`1440×900`, `1280×800`, `1024×768` at `high`; `768×1024`, `430×932`, `390×844`, `360×780` at `medium`):** Verified `engine = "r3f-webgl"`, `canvasCount = 1`, `overflow = false`, `0` experimental canvases, and `maxDpr = 1` retained on mobile (`<768px`).
- **Dark & Light Themes + Floating Chatbot:** Verified `canvasCount = 1` across Dark/Light transitions and with `Ask NEXORA` open (`0` console/page errors).
- **Resilience (`Checkpoint H`):** Verified `prefers-reduced-motion` (`reduced-static`, `0` canvases), `webglcontextlost` -> `canvas-2d` fallback, `/?river=2d` (`data-river-engine="canvas-2d"`), `TAB_HIDDEN` `"demand"` frameloop, pointer exit recovery, and `disposeRiverGpuResources()` cleanup.
