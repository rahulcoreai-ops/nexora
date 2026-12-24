# Phase 1 — Responsive & Theme Audit

## 1. Responsive Preset & Viewport Matrix (Verified in Headed Chromium)

| Viewport | Tier | Quality Preset | Base Particle Count (8+ cores / <=4 cores) | `maxDpr` | Globe Profile (`radius`, `centerX`, `centerY`, `camZ`) | Canvas Count | Overflow |
|---|---|---|---|---|---|---|---|
| `1440×900` | `desktop` | `high` | `6400` / `5120` | `1.5` | `1.06`, `-2.26`, `2.62`, `9.8` | `1` | `false` |
| `1280×800` | `desktop` | `high` | `6400` / `5120` | `1.5` | `1.06`, `-2.26`, `2.62`, `9.8` | `1` | `false` |
| `1024×768` | `desktop` | `high` | `6400` / `5120` | `1.5` | `1.06`, `-2.26`, `2.62`, `9.8` | `1` | `false` |
| `768×1024` | `tablet` | `medium` | `3200` / `2560` | `1.25` | `1.08`, `2.15`, `2.02`, `10.1` | `1` | `false` |
| `430×932` | `mobile` | `medium` | `2850` / `2280` | `1` (capped) | `0.62`, `1.44`, `3.68`, `10.4` | `1` | `false` |
| `390×844` | `mobile` | `medium` | `2850` / `2280` | `1` (capped) | `0.62`, `1.44`, `3.68`, `10.4` | `1` | `false` |
| `360×780` | `mobile` | `medium` | `2850` / `2280` | `1` (capped) | `0.62`, `1.44`, `3.68`, `10.4` | `1` | `false` |

- **Source References:** `resolveViewportTier` (`river-stage-config.ts:193-202`), `RIVER_3D_QUALITY_PRESETS` & `resolveParticleCountForPreset` (`river-section-config.ts:95-141`), `RIVER_GLOBE_TIER_PROFILES` (`river-globe-geometry.ts:13-35`), `maxDpr` mobile cap (`river-canvas-3d.tsx:177`).

---

## 2. Dark & Light Theme Adaptation

- **Palette & Blending (`river-gpu-resources.ts:24-37`, `river-particles-3d.tsx:114`):**
  - **Dark (`data-theme="dark"`):** `coreColor: "#c7f36b"`, `sparkColor: "#fbfff0"`, `haloColor: "#98c24a"`, `alphaGain: 1.38`, `THREE.AdditiveBlending`.
  - **Light (`data-theme="light"`):** `coreColor: "#526b2d"`, `sparkColor: "#263511"`, `haloColor: "#6e8747"`, `alphaGain: 1.34`, `THREE.NormalBlending`.
- **Theme Switch Behavior:** `MutationObserver` on `document.documentElement` updates `themeMode`. `RiverParticles3D` recreates `ShaderMaterial` + `DataTexture` (to swap blending mode) without remounting `<Canvas>` or losing the WebGL context.
