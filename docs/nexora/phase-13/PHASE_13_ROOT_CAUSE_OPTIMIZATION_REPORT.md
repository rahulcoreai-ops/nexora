# Phase 13 — Root-Cause Optimization Report

## 1. Hypotheses Tested
1. **Mist Overdraw & Ring Tessellation (`river-shaders.ts`, `river-globe-rings.tsx`):**
   - Capped `layer 4` Mist `ptG` in the pure-Globe fast path (`uMorphProgress <= 0.001`) from `44.0 * uDpr` to `mix(20.0, 14.0, uIsMobile) * uDpr` (reducing center-of-Globe fragment overdraw ~4x while `RiverGlobeRings` provides the core depth sphere).
   - Reduced `RiverGlobeRings` tessellation from `SphereGeometry(32,32)` + `TorusGeometry(12,120)` to `SphereGeometry(24,24)` + `TorusGeometry(8,72)` (~58% fewer ring triangles).
2. **Liquid Glass Preservation:**
   - Per Phase 13 constraints, `backdrop-filter` surfaces in `Playground`, `Pricing`, `Footer`, and `FloatingChatbot` were **not** degraded or removed.

## 2. Observed Impact
- `heroGlobeIdle`: mean rAF improved from `21.39 ms` (`over16_7: 42`, `over24: 19`, `over33: 12`) to `20.40 ms` (`over16_7: 38`, `over24: 16`, `over33: 11`).
- `midMorph`: mean rAF improved from `19.15 ms` (`over50: 1`) to `18.52 ms` (`over50: 0`).
- `Playground` (`28.73 ms`), `Pricing` (`29.03 ms`), `Footer` (`36.13 ms`), and `Chatbot Open` (`24.84 ms`) remain compositor `backdrop-filter`-bound over the fixed WebGL canvas (hardware/Chromium compositor limitation when preserving full Liquid Glass blur).
