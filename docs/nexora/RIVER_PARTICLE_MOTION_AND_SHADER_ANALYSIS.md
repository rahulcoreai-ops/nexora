# NEXORA — Particle Motion & GLSL Shader Analysis

**Primary Files:**
- `src/components/river/r3f/river-globe-geometry.ts`
- `src/components/river/r3f/river-gpu-resources.ts`
- `src/components/river/r3f/river-shaders.ts`
- `src/components/river/r3f/river-particles-3d.tsx`
- `src/components/river/r3f/river-wake-3d.ts`
- `src/components/river/river-motion-controller.ts`
- `src/components/river/river-motion-state.ts`

---

## 1. Globe Geometry Mathematics (`river-globe-geometry.ts`)

- **Distribution:** Uniform Fibonacci sphere (`GOLDEN_ANGLE = PI * (3 - sqrt(5))`) with deterministic PRNG perturbation (`seededUnit(index, 11..14)`) and organic azimuthal wave (`sin(index * 0.13 + rB * 2*PI) * 0.22`) to prevent mechanical lattice artifacts.
- **23° Tilted Equatorial Condensation (`L68-L80`):** 38% of `Core` (`layerId === 0`) and `Accent Spark` (`layerId === 3`) particles are gently pinched toward a `0.4 rad` (~23°) tilted plane, creating a denser luminous equatorial band.
- **Multi-Shell Depth (`L83-L96`):**
  - `Core`: `r = 0.96 ± 0.055`
  - `Secondary`: `r = 0.72..1.08`
  - `Foreground`: `r = 1.07..1.25`
  - `Accent Spark`: `r = 0.97..1.06`
  - `Atmospheric Mist`: `r = 0.22..0.60` (soft volumetric core)
- **Stagger Seed (`aGlobeSeed`):** `verticalBias + rD * 0.45`, biasing formation and morph unwinding smoothly from bottom to top.

---

## 2. Complete GLSL Shader Uniform Reference (`river-shaders.ts`)

| Uniform | Type | Updated By | Visual Effect |
|---|---|---|---|
| `uSplineLut` | `sampler2D` (`128×4` `FloatType`) | `RiverParticles3D` (`useEffect` & `measurementsVersion` change) | Encodes 4 branch X positions, opacity/width/density/pointer weights, stage bell weights, horizon/footer/Z-span/stageCode |
| `uTime` | `float` | `RiverParticles3D.useFrame` | Drives longitudinal wave undulation, spark breathing, Playground orbital eddies, and CTA horizon wave |
| `uFlowOffset` | `float` | `RiverParticles3D.useFrame` | Continuous `[0, 1)` longitudinal stream wrap (`fract(aYNorm + uFlowOffset * aSpeed)`) |
| `uViewTopNorm` | `float` | `RiverParticles3D.useFrame` | Normalized scroll top (`scrollY / docH`) for viewport-relative Y mapping & culling |
| `uViewSpanNorm` | `float` | `RiverParticles3D.useFrame` | Normalized viewport height (`size.height / docH`) |
| `uDpr` | `float` | `RiverParticles3D.useFrame` | Scales `gl_PointSize` by active devicePixelRatio |
| `uSizeScale` | `float` | `RiverParticles3D.useFrame` | Quality preset point size multiplier (`1.0` high, `1.05` medium, `1.06` low) |
| `uWorldHalfW` / `uWorldHalfH` | `float` | `RiverParticles3D.useFrame` | Three.js viewport half-extents for normalized `[0,1]` -> world-space mapping |
| `uBreath` | `float` | `RiverMotionState` | Subtle luminance breathing (`0.88–1.05`) in `READING_IDLE` / `EXTENDED_IDLE` |
| `uPulseStageCode` / `uPulseIntensity` | `float` | `RIVER_PULSE_EVENT` custom event | Boosts local stage opacity (`+0.25 * uPulseIntensity`) on interactive UI triggers |
| `uIsMobile` / `uEnableForeground` | `float` | `RiverParticles3D` | Adjusts ribbon compression, mobile point size (`1.24×`), and foreground layer culling |
| `uFormationProgress` | `float` | `RiverLoadingState` | Controls Globe radial expansion (`mix(0.76, 1.0, formEase)`), swirl unwind, and fade (`0.68 -> 1.0`) |
| `uMorphProgress` | `float` | `RiverLoadingState` | `<= 0.001` fast-paths pure Globe; `0..1` interpolates Globe->River + `flowSwirl`; `>= 0.999` fast-paths pure River |
| `uGlobeRotation` / `uGlobePulse` | `float` | `RiverLoadingState` | Multi-layer differential spin (`mix(1.0, -0.45, isSecondary)`), breathing (`±5.8%`), and meridional energy wave |
| `uGlobeCenter` / `uGlobeRadius` / `uGlobeAlphaScale` | `vec2` / `float` | `RIVER_GLOBE_TIER_PROFILES[tier]` | Positions & scales the Globe per viewport tier (desktop/tablet/mobile) |
| `uWakePos[10]` / `uWakeVel[10]` / `uHasActiveWake` | `vec4[]` / `float` | `stepWakeTrail` (`river-wake-3d.ts`) | 10-tap decaying spatial wake ring buffer (`1.95` world-unit radius, bounded `<= 0.48` XY / `±0.34` Z deflection) |
| `uPointerNdc` / `uPointerWake` | `vec2` / `float` | `RiverMotionController` | Tilts/rotates pure Globe (`±0.24 rad` yaw, `±0.11 rad` pitch) and boosts Globe/River wake intensity |
| `uCoreColor` / `uSparkColor` / `uHaloColor` | `vec3` | `RIVER_3D_THEME_PALETTES[themeMode]` | Theme-specific chartreuse (Dark) or deep olive (Light) particle colors |
| `uThemeAlpha` / `uIsDark` | `float` | `RIVER_3D_THEME_PALETTES[themeMode]` | Theme alpha gain (`1.38` dark / `1.34` light) & mist opacity |

### Uniform Safety Audit
- **Undefined Uniform Protection:** `ensureRiverShaderUniforms()` (`river-shaders.ts:575-678`) validates and repairs every uniform slot before frame writes, preventing `Cannot set properties of undefined` even across HMR or material recreation.
- **Zero Per-Frame Allocations:** `uGlobeCenter`, `uPointerNdc`, `uWakePos[k]`, and `uWakeVel[k]` mutate existing `Vector2`/`Vector4` instances in place via `.set()` / `.copy()`.

---

## 3. Fragment Shader & Blending (`river-shaders.ts:435-483`)

- **Early Discard:** `if (vAlpha < 0.014) discard;` and circular radial discard `if (r > 1.0) discard;`.
- **Layer Shaping:**
  - `Core` / `Spark`: Crisp center (`smoothstep(0.64, 0.0, r)`) + exponential halo (`exp(-r * r * 2.7)`).
  - `Foreground`: Soft near-camera bokeh (`smoothstep(1.0, 0.2, r) * 0.54`).
  - `Atmospheric Mist`: Wide Gaussian glow (`exp(-r * r * 1.95) * (0.36 dark / 0.24 light)`).
- **Theme Blending:** `THREE.AdditiveBlending` in Dark mode for luminous energy; `THREE.NormalBlending` in Light mode (`river-particles-3d.tsx:114`) so dark-olive particles remain crisp against `#F6F7F3`.

---

## 4. Scroll, Pointer & Attention-Aware State Machine

- **Scroll (`Motion` integration):** `useScroll()`, `useVelocity(scrollY)`, and `useSpring(scrollVelocity, { stiffness: 170, damping: 32, mass: 0.45 })` feed `stepFrame()` without React re-renders.
- **Attention States (`river-motion-state.ts:83-168`):**
  - `ACTIVE_SCROLL`: Triggered when `scrollDelta > 0.75px` or `absVel > 18 px/s`. Boosts `flowSpeedFactor` up to `1 + 1.65 * 0.45` and adds signed `scrollFlowBias` (`-0.55..+0.85`).
  - `SECTION_TRANSITION`: Held for `550ms` upon crossing stage boundaries while scrolling.
  - `READING_IDLE`: Entered `1800ms` after scroll stops (`readingSpeedFactor: 0.17`).
  - `EXTENDED_IDLE`: Entered `9500ms` after scroll stops (`extendedSpeedFactor: 0.06`, gentle breathing `0.88–0.96`).
  - `TAB_HIDDEN`: Entered on `document.hidden === true`; switches R3F `frameloop` to `"demand"` (`river-canvas-3d.tsx:179`).
  - `REDUCED_MOTION`: Freezes simulation (`flowSpeedFactor = 0`); `RiverRenderer` skips WebGL entirely unless `?river=3d`.
- **Pointer Interaction:** Only fine pointers (`mouse`/`pen`) activate `pointerActive`; `pointerleave`, `pointercancel`, `blur`, and `mouseleave` clear `pointerActive = false` and smoothly decay `pointerWake` (`exp(-dt * 3.1)`).
