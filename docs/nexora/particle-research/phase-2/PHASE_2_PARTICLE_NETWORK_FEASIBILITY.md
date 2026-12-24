# Phase 2 — Particle Network Feasibility Study (Optional Experiment)

**Current State:** NEXORA's production engine (`RiverParticles3D`) renders only `THREE.Points`. No neighbor-connection lines exist.

---

## 1. Technical Trade-Off Analysis

| Approach | Complexity | Draw Calls / Buffers | Mobile Risk | Visual Fit for NEXORA |
|---|---|---|---|---|
| **Naive All-Pairs** | `O(N²)` (~20.48M checks at `6,400` pts) | Dynamic `LineSegments` | **Severe (unacceptable)** | Too dense/chaotic |
| **Spatial Hash Grid (Full Field)** | `O(N)` (~6,400 cell inserts + 27-neighbor lookups/frame on CPU) | Dynamic `Float32Array` upload every frame | **High** (GC / CPU spikes on mobile) | Risks generic "AI constellation" look |
| **Cursor-Local Subset (`<= 24–32` nodes)** | `O(K)` (`K <= 48` Spark/Core candidates near pointer) | 1 preallocated `LineSegments` (`max 48` lines = `96` vertices) | **Low** (disabled on `mobile` / `reduced-motion`) | Subtle, restrained tactical accent |

---

## 2. Recommendation

- **Exclude from mandatory production scope.** Full-field neural networks contradict NEXORA's calm, fluid river identity and risk looking like generic AI templates.
- **Optional Experiment C only:** Test a **cursor-local** (`radius <= 1.4` world units, `<= 24` faint chartreuse filaments, `opacity <= 0.18`, desktop-only) `LineSegments` experiment in isolation; promote **only** if it enhances interaction without adding frame jitter (`<= 0.3 ms` JS) or visual clutter.
