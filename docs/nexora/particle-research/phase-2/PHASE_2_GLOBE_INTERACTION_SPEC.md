# Phase 2 — Particle Globe Interaction Specification

**Current Gap:** `stepWakeTrail()` (`src/components/river/r3f/river-particles-3d.tsx:218`) is gated by `snap.morphProgress >= 0.35`. During pure Globe stages (`uMorphProgress <= 0.001`), the shader fast-path (`river-shaders.ts:99-168`) applies pointer tilt/spin (`uPointerNdc`) and global luminance (`uPointerWake * 0.16`), but zero localized particle displacement.

---

## 1. Interaction State Diagram

```mermaid
stateDiagram-v2
    [*] --> IdleOrbit: No fine pointer / pointer left
    IdleOrbit --> HoverWake: Fine pointer enters viewport (mouse/pen)
    HoverWake --> IdleOrbit: pointerleave / blur / pointercancel
    HoverWake --> TouchPulse: Mobile tap (pointerdown impulse)
    TouchPulse --> IdleOrbit: Exponential wake decay (exp(-dt * 3.1))
    IdleOrbit --> ReducedStatic: prefers-reduced-motion
```

---

## 2. Three Interaction Concepts Evaluated

### Concept A — Localized Particle Repulsion
- **Visual Behavior:** Particles near the projected cursor ray gently part outward along the spherical tangent plane.
- **Shader Approach:** Project `uPointerNdc` into world-space at `z = 0` (`uWorldHalfW`, `uWorldHalfH`), compute 2D distance `d = length(gWorld.xy - pointerWorld)` in the pure-Globe branch, and displace along `normalize(gWorld.xy - pointerWorld)` with cosine bell envelope `0.5 * (1.0 + cos(PI * d / radius))`.
- **Pros / Cons:** Clean parting, zero permanent drift; feels slightly mechanical without rotational fluid motion.

### Concept B — Tangential Swirl
- **Visual Behavior:** Particles near the cursor orbit tangentially (`vec2(-dir.y, dir.x)`) around the pointer, creating a quiet fluid vortex on the sphere's surface.
- **Pros / Cons:** Preserves spherical silhouette cleanly; lacks the tactile "parting" cue when hovering directly over the core.

### Concept C — Combined Wake Interaction (**RECOMMENDED**)
- **Visual Behavior:** Combines gentle radial parting (`0.14 * uGlobeRadius`) with tangential fluid swirl (`0.11 * uGlobeRadius`), subtle Z-depth ripple (`±0.08 * uGlobeRadius`), and localized luminance shimmer (`+0.22 * env`), while preserving the 23° equatorial condensation and all 5 depth layers.
- **Uniform Contract:** Reuses existing `uPointerNdc`, `uPointerWake`, `uWorldHalfW`, `uWorldHalfH`, `uGlobeCenter`, `uGlobeRadius` — **zero new uniform slots required** (or optional `uGlobeWakeRadius` scalar if tuned).
- **Interaction Radius & Limits:**
  - `radius = uGlobeRadius * 0.72` (desktop `~0.76` world units, mobile `~0.45` world units).
  - Hard displacement clamp: `length(dispXY) <= uGlobeRadius * 0.22` so particles never detach from the sphere or explode.
- **Recovery Behavior:** Purely declarative function of `uPointerWake` (which decays via `exp(-dt * 3.1)` in `river-motion-controller.ts:508` on pointer stop/leave), guaranteeing smooth, spring-like return to exact Fibonacci coordinates with zero accumulated drift.
- **Mobile & Accessibility:** Touch `pointerdown` triggers a brief `0.52` `pointerWake` impulse (`river-motion-controller.ts:323`) that ripples and decays smoothly; `prefers-reduced-motion` disables all pointer wake (`river-motion-controller.ts:302`).
- **Performance:** ~12 ALU ops per vertex inside the existing pure-Globe fast-path (`0` extra buffers, `0` JS allocations).
