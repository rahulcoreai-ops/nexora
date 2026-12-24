# Phase 1 — Phase 2 Input Specification

**Purpose:** Actionable engineering constraints and guardrails for Phase 2 (to be executed only after explicit approval).

---

## 1. Non-Negotiable Architectural Guardrails

1. **Single Persistent WebGL Canvas:** Keep one `<Canvas>` (`RiverCanvas3D`) and one shared `THREE.Points` (`RiverParticles3D`) for Globe, Morph, and River.
2. **Preserve Motion + R3F Stack:** Keep `motion/react` (`useScroll`, `useVelocity`, `useSpring`) + `@react-three/fiber` + `three`. Do **not** install `tsParticles`, `ogl`, or `gsap`.
3. **Preserve Landing Page & Chatbot:** Zero modifications to marketing sections, typography, colors, or `FloatingChatbot`.
4. **Zero Per-Frame Allocations & Zero `setState` in `useFrame`:** Maintain `ensureRiverShaderUniforms()` parity and pre-allocated `Vector2`/`Vector4`/`Vector3` refs.

---

## 2. Approved Phase 2 Scope Candidates (Pending Approval)

1. **Spherical Globe Pointer Wake (P1):**
   - Map `uPointerNdc` onto the Globe plane (`uGlobeCenter`, `uGlobeRadius`) inside `RIVER_VERTEX_SHADER`'s pure-Globe fast-path (`uMorphProgress <= 0.001`) to create bounded tangential swirl & subtle repulsion without allocating extra buffers.
2. **Organic Mid-Section Streamline Modulation (P2):**
   - Enrich `waveA`/`waveB` in `RIVER_VERTEX_SHADER` (`L220-L265`) with a low-cost multi-frequency curl offset so `Playground` and `AI Workspace` strands flow organically while honoring `CLARITY_MAX_OPACITY_MULTIPLIER` (`0.1`) in `Pricing`.
3. **Slow-Network Lifecycle Tuning (P1):**
   - Calibrate `DEFAULT_RIVER_LOADING_CONFIG` (`maxReadyWaitMs`) so `RIVER_ACTIVE` completes reliably under `12s` on Slow 3G without skipping the Globe on normal connections.
4. **Canvas 2D Telemetry Parity (P2):**
   - Add `data-river-engine="canvas-2d"` to `RiverOfIntelligenceCanvas`'s root container.
