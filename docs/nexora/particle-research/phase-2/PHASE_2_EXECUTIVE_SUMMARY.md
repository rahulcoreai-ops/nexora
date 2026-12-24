# Phase 2 — Executive Summary: Visual Gap Analysis & Art Direction

**Status:** Phase 2 Research & Specification Complete (Zero production code modified).

---

## 1. Unified Art Direction & Approved Scope

NEXORA's Particle Globe and River of Intelligence will remain **one unified `THREE.Points` WebGL system** (`Obsidian / Ivory / Muted Chartreuse / Deep Olive`), enhanced through targeted, architecture-preserving refinements:

1. **Particle Globe Interaction (`PHASE_2_GLOBE_INTERACTION_SPEC.md`):**
   - **Recommended:** **Concept C — Combined Wake Interaction** (localized radial parting + tangential swirl + smooth `exp(-dt * 3.1)` recovery, clamped to `0.22 * uGlobeRadius`) inside `RIVER_VERTEX_SHADER`'s pure-Globe fast-path.
2. **Organic River Flow (`PHASE_2_ORGANIC_RIVER_MOTION_SPEC.md`):**
   - Add `expW`/`appW`-weighted multi-frequency curl modulation and layer phase offsets in `Playground` and `AI Workspace`, while keeping `Hero`, `How It Works`, `Adaptive Intelligence`, `Pricing`, and `Footer` untouched.
3. **Particle Network (`PHASE_2_PARTICLE_NETWORK_FEASIBILITY.md`):**
   - **Excluded** from mandatory production scope; `O(N²)` pairing is rejected. Evaluated only as an optional, desktop-only cursor-local experiment (`Experiment C`).
4. **Slow Network Loading (`PHASE_2_LOADING_OPTIMIZATION_STRATEGY.md`):**
   - `maxReadyWaitMs (2400 ms)` is a fallback timeout, not the cause of Slow 3G's `10.5s` `INITIALIZING` delay (which comes from downloading deferred Three.js/R3F chunks). Focus on post-FCP preload evaluation and chunk-size inspection rather than blindly shortening Globe holds.
5. **Mobile Quality (`PHASE_2_MOBILE_QUALITY_SPEC.md`):**
   - Keep `maxDpr = 1` in production; benchmark `maxDpr = 1.25` in isolated **Experiment D** before deciding.

---

## 2. Recommended Phase 3 Execution Order

1. **Experiment A:** Spherical Globe Cursor Wake (`/river-prototype?exp=globe-wake`)
2. **Experiment B:** Organic Curl River Flow (`/river-prototype?exp=curl-flow`)
3. **Experiment D:** Mobile DPR `1.25` vs `1.0` Benchmark (`/river-prototype`)
4. **Experiment C (Optional):** Cursor-local Neural Filaments (promote only if art direction clearly benefits)
