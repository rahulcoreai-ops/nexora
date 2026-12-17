# NEXORA — Phase 3.6 Implementation Report

## 1. Summary of Root-Level Fixes

Rather than inflating particle opacity globally or building a second particle canvas, Phase 3.6 resolved the three exact geometric, shader, and CSS causes documented in [`PHASE_3_6_ROOT_CAUSE_REPORT.md`](./PHASE_3_6_ROOT_CAUSE_REPORT.md) while keeping the single `THREE.Points` GPU pipeline, `128×4` LUT River geometry, and zero extra runtime dependencies intact.

| Module Changed | Exact Change | Purpose |
| :--- | :--- | :--- |
| `src/components/river/r3f/river-globe-geometry.ts` | Updated `RIVER_GLOBE_TIER_PROFILES`: Desktop `(centerWorldX: -2.26, centerWorldY: 2.62, radiusWorld: 1.06, globeAlphaScale: 0.80)`, Tablet `(2.15, 2.02, 1.08, 0.74)`, Mobile `(1.05, 2.32, 0.74, 0.46)` | Moves desktop/tablet Globes out from behind `NexoraWorkspacePreview` into the open architectural pocket below the Navbar and above the Hero headline (`>98%` unoccluded), and softens mobile brightness over body text. |
| `src/components/river/river-fallback.tsx` | Aligned `DESKTOP_GLOBE_DOTS (520, 524, 246, 127)`, `TABLET_GLOBE_DOTS (340, 588, 339, 143)`, `MOBILE_GLOBE_DOTS (210, 266, 268, 78)`, and glow `<circle>` coordinates; added front-hemisphere & spherical limb weighting | Matches PerspectiveCamera projection (`fov: 42°`) pixel-for-pixel across Dark (`#C7F36B`) and Light (`#526B2D`) themes so SSR first paint & No-JS mode display an unmistakable Fibonacci nano-particle sphere. |
| `src/components/river/r3f/river-shaders.ts` | Replaced radial `swirlSeed` isotropic explosion (`mix(0.14, 1.0, formEase) + 0.34`) with coherent Y-axis tangential orbital convergence (`mix(0.76, 1.0, formEase) + subtleDrift * 0.065`) in both Globe fast-path and morph path; lifted initial `globeFormationFade` (`0.68..1.0`) and Light desktop `themeGlobeScale` (`0.62`) | Eliminates early GPU frame particle scatter (`6.04.11 PM` defect) so the sphere holds sharp spherical Gestalt from frame 1 (`improve-animations` coherence discipline). |
| `src/components/river/river-loading-controller.ts` | Increased initial `formationProgress` in `createRiverLoadingState()` from `0.24` to `0.36` | Ensures first GPU frame starts cleanly settled into the spherical silhouette before morphing smoothly into River paths. |
| `src/app/globals.css` | Changed `@keyframes nx-globe-bootstrap-breathe` to animate pure `opacity` (`0.92 -> 1.0`) without `rotate(...)` around `50% 50%` | Prevents SSR SVG Bootstrap layer from drifting diagonally out of registration with the off-center WebGL Globe during cross-dissolve. |
| `src/tests/river-globe-morph.test.tsx` & `e2e/landing.spec.ts` | Added Phase 3.6 visual density (`>= 450` SSR circles), unoccluded desktop positioning (`meanX < previewLeft`), coherent shader regression assertions, No-JS check, and Slow-3G transition check | Prevents regressions beyond naive element-existence checks. |

---

## 2. Preserved Production Architecture

- **Single `THREE.Points` GPU Particle System:** One shared `BufferGeometry` + `ShaderMaterial` + `128×4` Float/RGBA LUT renders Globe Formation, Active Breathing Globe, Morphing Spiral Transition, and all 7 scroll-synchronized River stages.
- **No Unrelated Product Changes:** Navbar, Hero copy/buttons, Workspace Simulation, Academy, Playground, Pricing, and Footer remain untouched.
- **Installed UI Skills Preserved in `.agents/skills/`:** `ui-skills-root`, `improve-ui`, and `improve-animations` alongside project UI Skills reference docs.
