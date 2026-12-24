# Phase 3 — Phase 4 Integration Recommendations

**Do Not Integrate Until Explicitly Approved.**

---

## 1. Recommended Phase 4 Integration Candidates

1. **Integrate Experiment A (Spherical Globe Cursor Wake) — P1:**
   - Port `GLSL_GLOBE_WAKE_BLOCK` into `river-shaders.ts` (`uMorphProgress <= 0.001` branch) using existing `uPointerNdc`, `uPointerWake`, `uWorldHalfW`, `uWorldHalfH`, `uGlobeCenter`, `uGlobeRadius` (fixed default parameters: `0.72` radius scale, `0.14` radial, `0.11` tangential, `0.08` depth, `0.22` clamp).
2. **Integrate Experiment B (Organic Curl River Flow) — P1:**
   - Port `GLSL_CURL_FLOW_BLOCK` into `river-shaders.ts` (`appW` / `expW` weighted, `clarityGuard` protecting `Pricing` and `Footer`).
3. **Defer Mobile DPR `1.25` Change — P2:**
   - Keep production `maxDpr = 1` on `tier === "mobile"` until tested on physical mobile devices (since emulation cannot measure battery/thermal throttling).
4. **Do Not Integrate Experiment C (Neural Filaments):**
   - Permanently excluded per Phase 3 visual evaluation.
5. **Optional Cleanup (P2):**
   - Add `data-river-engine="canvas-2d"` to `RiverOfIntelligenceCanvas` (`river-canvas.tsx`) and consider tuning `maxReadyWaitMs` if Slow 3G testing requires faster fallback settling.
