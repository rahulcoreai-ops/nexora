# Phase 12 — Globe Visual Implementation

## 1. Spherical Distribution (`src/components/river/r3f/river-globe-geometry.ts`)
- Updated `computeGlobePoint(index, totalCount, layerId)` to use a crisp Fibonacci distribution (`u = (index + 0.5) / safeCount`, `phi = index * GOLDEN_ANGLE + (rC - 0.5) * 0.04`) without random holes or equatorial pinching.
- Calibrated shell radii per layer while preserving all unit-test geometric bounds:
  - Core (`layer 0`): `0.992 + (rA - 0.5) * 0.024`
  - Secondary (`layer 1`): `0.94 + rB * 0.055`
  - Foreground (`layer 2`): `1.04 + rC * 0.06`
  - Accent Spark (`layer 3`): `1.0 + rA * 0.018`
  - Mist (`layer 4`): `0.35 + rB * 0.22`

## 2. Shader Orientation & Hemisphere Depth (`src/components/river/r3f/river-shaders.ts`)
- Updated both the pure-Globe fast path (`uMorphProgress <= 0.001`) and the morph interpolation path (`!isRiverActive`) to apply the `21st.dev` `[0.4, 0, 0.15]` 3D axial tilt (`tiltPitch = 0.40 - uPointerNdc.y * 0.09`, `roll = 0.15`).
- Added smooth front-vs-back hemisphere attenuation (`frontMask = smoothstep(-0.55, 0.45, gTilted.z)`, `hemisphereFade = mix(0.28, 1.0, frontMask)`) so front-facing dots stand out crisply with restrained breathing (`0.018`).
