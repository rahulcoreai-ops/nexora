# Phase 2 — Technical Feasibility & Risk Register

## 1. Feasibility & Uniform Contract Summary

- **Experiment A (Globe Wake):** Feasible inside `RIVER_VERTEX_SHADER`'s existing pure-Globe fast-path (`river-shaders.ts:99-168`). Reuses `uPointerNdc`, `uPointerWake`, `uWorldHalfW`, `uWorldHalfH`, `uGlobeCenter`, `uGlobeRadius`. Zero new buffers or JS allocations.
- **Experiment B (Organic Curl River):** Feasible inside `RIVER_VERTEX_SHADER` (`L220-L265`) using existing `evalYNorm`, `uTime`, `strandPhi`, `rowWeights`. Zero CPU or LUT changes.
- **Experiment C (Cursor-Local Filaments):** Optional; requires a preallocated `THREE.LineSegments` (`<= 48` segments) + CPU proximity scan over a small subset. Higher complexity and risk of visual clutter.
- **Experiment D (Mobile DPR `1.25`):** One-line config test in `RiverCanvas3D`; primary risk is mobile GPU fill-rate drop on low-end devices.

---

## 2. Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| **Globe wake breaks silhouette or detaches particles** | Medium | High | Clamp displacement `<= 0.22 * uGlobeRadius`; use declarative decay via `uPointerWake`. |
| **Curl modulation obscures `Pricing` or `Workspace` text** | Low | High | Weight curl by `expW` / `appW` and zero it out when `clarity` (`stageCode == 5`) or `footerFade < 0.9` is active. |
| **Uniform mismatch during HMR** | Low | High | Register any new uniforms in both `createRiverShaderUniforms()` and `ensureRiverShaderUniforms()` (`river-shaders.ts:520-678`). |
| **Mobile DPR `1.25` causes frame drops > 24ms** | Medium | Medium | Gate behind Experiment D benchmarks on `390×844` & `360×780` with CPU/GPU throttling before any production change. |
| **Slow 3G chunk load regression** | Medium | Medium | Do not add new runtime dependencies or unsplit shaders/geometries. |
