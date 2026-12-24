# NEXORA Customer Dashboard — Performance Report

- **Single Shared River Canvas:** Reuses `RiverOfIntelligenceCanvas` (`canvasCount: 1` verified across all 18 QA runs and E2E); zero duplicate canvases or extra WebGL contexts.
- **Debounced Search:** Sidebar conversation search debounces at `140ms` to avoid unnecessary re-filtering on fast typing.
- **GPU-Friendly Motion:** Dropdown, drawer, and message entrance animations use `transform` and `opacity` with short `170–240ms` durations and zero idle animation loops when drawers/menus are closed.
