# Phase 10 — Phase 11 Recommendations

1. **Physical Mobile Device Validation:** Perform hands-on testing on physical iOS Safari and Android Chrome to verify preloader reveal timing, touch-scroll isolation, and `maxDpr = 1` smoothness.
2. **CI Playwright Worker Configuration:** Consider setting `workers: 1` for WebGL-heavy E2E suites in `playwright.config.ts` on software-rendered CI runners (SwiftShader) to avoid parallel WebGL CPU contention.
3. **Optional Preloader Telemetry:** If desired in production, emit a lightweight `performance.mark` on `PRELOADER_REVEALED` to track real-user cold/warm reveal distributions.
