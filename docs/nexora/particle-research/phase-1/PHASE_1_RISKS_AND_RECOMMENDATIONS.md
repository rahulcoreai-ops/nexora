# Phase 1 — Risks & Recommendations

## 1. Investigation Answers (Section 8 Checklist)

1. **Why WebGL init takes several seconds:** `18` dynamic script chunks + a `1686 ms` JS/WebGL compile & buffer-upload long task (`phase1-metrics.json`), compounded by `400 Kbps` Slow 3G download (`10,530 ms` to `INITIALIZING`).
2. **Earlier critical readiness:** Can be improved in Phase 2 by tightening `maxReadyWaitMs` (`2400 ms -> 1600 ms`) and optionally preloading the R3F chunk gently after FCP.
3. **Globe hold duration:** `formationDurationMs (560)` + `minGlobeHoldMs (1050)` + `morphDurationMs (1050)` = `2.66s` intentional hold; feels calm on normal broadband, slightly long on Slow 3G.
4. **Why localized pointer wake is unavailable in pure Globe mode:** `river-particles-3d.tsx:218` gates `stepWakeTrail` to `snap.morphProgress >= 0.35`, and the GLSL pure-Globe fast-path (`river-shaders.ts:99-168`) does not sample `uWakePos`.
5. **Flow Field uniformity:** Continuous and coherent, though mid-sections (`Playground`) read slightly vertical (`p1-playground.png`).
6. **Particle density distribution:** Deterministic 5-layer allocation (`56/22/9/8/5%`) with `aKeep` filtering works well.
7. **Atmospheric Mist:** Adds soft volumetric depth in Dark mode (`5%` of pool, capped point size); minimal overdraw.
8. **Particle-network capability:** None currently; avoid `O(N²)` pairs.
9. **Theme switching recreation:** Recreates `ShaderMaterial` + `DataTexture` (`river-particles-3d.tsx:107-180`), **not** `<Canvas>` or WebGL context.
10. **GPU resource disposal:** Verified in `useEffect` cleanup (`disposeRiverGpuResources`).
11. **Unnecessary React renders:** None in `useFrame`; all per-frame updates mutate refs/uniforms directly.
12. **Per-frame allocations:** Zero in `stepFrame()`, `stepWakeTrail()`, `RiverCamera3D`, and `RiverParticles3D`.
13. **Mobile quality preset:** Appropriate (`medium`, `2850` pts, `maxDpr = 1`), zero overflow.
14. **Fallback experience:** SVG Globe bootstrap and Canvas 2D fallback both preserve continuity, though `RiverOfIntelligenceCanvas` lacks `data-river-engine="canvas-2d"` attribute parity.
15. **Long-session stability:** `TAB_HIDDEN` and `isBelowFooter` switch R3F `frameloop` to `"demand"`, preventing background GPU burn.

---

## 2. Prioritized Recommendations for Phase 2

| Priority | Recommendation | Target Files | Expected Impact |
|---|---|---|---|
| **P1** | Add localized spherical pointer repulsion/swirl during pure Globe stages (`uMorphProgress <= 0.001`) | `river-particles-3d.tsx`, `river-shaders.ts` | Makes the initial Globe feel tactile and responsive to cursor hover. |
| **P1** | Tune `maxReadyWaitMs` (`2400 -> 1600 ms`) & optional fast-path morph smoothing on slow networks | `river-loading-controller.ts` | Prevents Slow 3G `RIVER_ACTIVE` timeouts (`>15s`). |
| **P2** | Add organic curl/lateral wave modulation in `RIVER_VERTEX_SHADER` for mid-page sections | `river-shaders.ts` | Reduces vertical lane stiffness in Playground/Workspace. |
| **P2** | Set `data-river-engine="canvas-2d"` synchronously on `RiverOfIntelligenceCanvas` | `river-canvas.tsx` | Fixes telemetry parity under `?river=2d` and `webglcontextlost`. |
| **P3** | Optional cursor-local filament connections (`<= 32` points near pointer) if art-directed in Phase 2 | `river-particles-3d.tsx` (new `LineSegments` or shader) | Subtle neural-network accent without `O(N²)` cost. |
