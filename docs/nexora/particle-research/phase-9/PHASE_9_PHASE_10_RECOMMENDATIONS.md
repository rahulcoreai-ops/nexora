# Phase 9 — Phase 10 Recommendations

1. **Physical Mobile Device Smoke Check:** Verify initial SVG-to-WebGL cross-dissolve smoothness on a physical iOS Safari and Android Chrome device to confirm zero frame hitching during `420ms` overlay fade.
2. **Playwright E2E Worker Stability:** Consider setting `workers: 1` (or increasing WebGL lifecycle poll timeouts slightly) in `playwright.config.ts` for CI environments running software WebGL (SwiftShader) so parallel WebGL contexts do not contend for CPU.
3. **Preserve Single-System Architecture:** Keep `computeGlobePoint()` (`river-globe-geometry.ts`) as the single source of truth for both `RiverStaticFallback` and `RiverParticles3D` in any future visual tuning.
