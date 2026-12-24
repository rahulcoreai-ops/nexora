# Phase 12 — Orbit Ring Implementation

## 1. Component (`src/components/river/r3f/river-globe-rings.tsx`)
Created `RiverGlobeRings` mounted inside `RiverScene3D` (same single `<Canvas>`, zero React `setState` per frame):
- **Outer Tilt Group:** Positioned at `[profile.centerWorldX, profile.centerWorldY, 0]` with `rotation={[0.4, 0, 0.15]}`.
- **Inner Rotation Group (`groupRef`):** Driven in `useFrame` via `group.rotation.y = snap.globeRotationRad` in lockstep with `RiverParticles3D`.
- **Meshes:**
  1. Faint inner depth sphere: `SphereGeometry(r * 0.985, 32, 32)` with `haloColor`, `opacity: (isDark ? 0.055 : 0.04) * visibilityAlpha`.
  2. Primary chartreuse ring: `TorusGeometry(r * 1.175, r * 0.0042, 12, 120)` at `[Math.PI / 2, 0, 0]`, `coreColor`, `opacity: (isDark ? 0.38 : 0.34) * visibilityAlpha`.
  3. Secondary olive/ivory ring: `TorusGeometry(r * 1.3, r * 0.0034, 12, 120)` at `[Math.PI / 2.4, 0.6, 0]`, `haloColor`, `opacity: (isDark ? 0.24 : 0.22) * visibilityAlpha`.

## 2. Morph Synchronization & Resource Disposal
- `morphT = clamp01(snap.morphProgress / 0.45)`, `fade = 1 - morphT * morphT * (3 - 2 * morphT)`, `visibilityAlpha = fade * formFade`.
- When `visibilityAlpha <= 0.005`, `group.visible = false` so rings never linger as detached circles in the River and cost zero draw calls while scrolled.
- All three `BufferGeometry` instances are disposed cleanly on unmount or tier resize.
