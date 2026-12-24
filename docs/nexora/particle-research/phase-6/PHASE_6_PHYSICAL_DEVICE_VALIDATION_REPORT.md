# Phase 6 — Physical Device Validation Report (Checkpoint C)

**Status:** **INCONCLUSIVE**  
**Production Mobile DPR:** Retained at `maxDpr = 1` (`src/components/river/r3f/river-canvas-3d.tsx:177`).

## Coverage & Gap
- **Emulated Chromium (`430×932`, `390×844`, `360×780`, `deviceScaleFactor: 2`):** Verified `engine = "r3f-webgl"`, `quality = "medium"`, `canvasCount = 1`, `overflow = false`, and `60.2–60.6 FPS` in Phase 3/5 benchmarks.
- **Physical Android Chrome & iOS Safari:** Not executed (no physical devices attached in this environment). Real-device thermal throttling, battery drain, and Safari WebGL fill-rate remain unverified.

## Manual Physical-Device Testing Checklist
1. Open `/` and `/river-experiments/phase-3?experiment=mobile-dpr&dpr=1` vs `dpr=1.25` on a mid-range Android Chrome device and a physical iPhone (iOS Safari).
2. Observe 5 minutes of continuous scroll + Globe wake + `Ask NEXORA` chatbot open/close.
3. Record device back-plate warmth, battery percentage delta, Safari Web Inspector / Chrome DevTools frame pacing, and confirm zero `webglcontextlost` events.
