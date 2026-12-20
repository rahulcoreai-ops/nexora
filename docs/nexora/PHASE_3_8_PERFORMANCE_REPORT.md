# NEXORA — Phase 3.8 Performance Report

**Measurement Scope:** Live `requestAnimationFrame` (`900 ms` active scroll window over `#workspace` across all 7 viewports + Dark/Light themes) and River lifecycle / GPU uniform overhead audit (`task-1917`).

---

## 1. Frame Pacing & Render Metrics (`task-1917`)

| Viewport & Theme | Active Scroll `rAF` Frames (`900ms`) | Avg Interval | P95 Interval | Max Interval | Dropped Frames (`> 24ms`) |
| --- | --- | --- | --- | --- | --- |
| `1440 × 900` (Dark) | `54` | `16.66 ms` | `17.6 ms` | `17.7 ms` | **`0`** |
| `1440 × 900` (Light) | `54` | `16.67 ms` | `17.6 ms` | `17.8 ms` | **`0`** |
| `1280 × 800` (Dark) | `54` | `16.66 ms` | `17.7 ms` | `17.7 ms` | **`0`** |
| `1024 × 768` (Dark) | `54` | `16.67 ms` | `17.6 ms` | `17.7 ms` | **`0`** |
| `768 × 1024` (Dark) | `54` | `16.65 ms` | `17.5 ms` | `17.6 ms` | **`0`** |
| `430 × 932` (Dark) | `54` | `16.65 ms` | `17.4 ms` | `17.6 ms` | **`0`** |
| `390 × 844` (Light) | `54` | `16.67 ms` | `17.6 ms` | `17.7 ms` | **`0`** |
| `360 × 780` (Dark) | `54` | `16.67 ms` | `17.6 ms` | `17.7 ms` | **`0`** |

---

## 2. Architecture & Animation Efficiency Notes

1. **Cursor Overlay Zero-Layout Overhead:** `WorkspaceDemoCursorOverlay` positions solely via GPU-composited `transform: translate3d(...)` (`transition-transform`), updating anchor rects only at discrete demo transitions and via `ResizeObserver` — zero `getBoundingClientRect()` polling inside animation frames.
2. **Reduced Overdraw Footprint:** Compacting the AI Workspace preview from `991 px` down to `523 px` reduces glass surface rasterization area over the underlying Three.js `THREE.Points` river while preserving legibility in both Obsidian and Ivory themes.
3. **Shader Uniform Contract & Wake Gate:** `ensureRiverShaderUniforms` keeps `uHasActiveWake` intact, allowing the GLSL vertex shader to short-circuit the 10-tap pointer wake loop when resting without runtime errors or extra allocations.
