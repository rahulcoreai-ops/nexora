# NEXORA — Phase 3.5: Visual Acceptance & Evidence Report

## 1. Visual Acceptance Matrix

Captured in Headed Google Chrome (`next start -p 3100`) under `verify-p35/` across Cold Fast Start, Page Reload, Slow 3G (`1.4 Mbps`), Dark Theme, Light Theme, Desktop (`1440×900`), and Mobile (`390×844`):

| Requirement | Status | Evidence & Observed Behavior |
| --- | --- | --- |
| **1. Initial SSR paint renders visible static Globe bootstrap (never `null`/blank)** | **PASS** | `renderToString` SSR HTML contains `<svg>` `<circle>` nano-particles (`data-river-engine="ssr-globe-bootstrap"`, `lifecycle="BOOTSTRAP"`); `p35-dark-desktop-fast-reload-t0.png` and `p35-light-mobile-fast-t0.png` confirm visible spherical projection at initial paint. |
| **2. Zero blank handoff during R3F load / WebGL `300×150` warmup** | **PASS** | `p35-light-mobile-fast` at `t=100ms` (`lifecycle: INITIALIZING`, `canvasSize: 300x150`) kept `bootstrapStatus: "active"` (`hasVisibleBackdrop: true`). Zero blank samples across 35ms interval monitor in E2E test #16 (`sawBlank === false`). |
| **3. Slow network maintains recognizable Globe preloader** | **PASS** | Under `1.4 Mbps` Slow 3G (`p35-dark-desktop-slow3g-t1000.png`), SVG Particle Globe remained continuously visible from `100ms` through `>4.1s` without falling back to faint lines or empty canvas. |
| **4. Clean edge-free SSR Globe halo + palette harmony** | **PASS** | Replaced flat circular background disc with `<radialGradient>` in `river-fallback.tsx`; `p35-dark-desktop-fast-reload-t0.png` & `p35-light-mobile-fast-t0.png` read as pure chartreuse/olive particle spheres over `#0B0D0C` / `#F6F7F3`. |
| **5. Real WebGL Globe formation & active rotation (`1440×900` & `390×844`)** | **PASS** | `GLOBE_FORMING -> GLOBE_ACTIVE` renders crisp layered sphere with internal depth and subtle rotation in both Dark & Light themes (`errors: []`, `warnings: []`). |
| **6. Seamless Globe -> Swirling Morph -> `RIVER_ACTIVE` continuity** | **PASS** | Continuous transition from Hero Globe (`p35-light-desktop-fast-river-hero.png`) straight through How It Works 4-channel alignment (`p35-dark-desktop-fast-river-howitworks.png`, `p35-light-desktop-fast-river-howitworks.png`) without particle disappearance or jump. |
| **7. Hero readability, navigation & UI hierarchy preserved** | **PASS** | Hero headline `"Work with AI. Grow with AI."`, CTAs, Navigation, and Workspace preview stay legible and interactive across all stages. |
| **8. All 7 viewports have zero horizontal overflow** | **PASS** | Verified in `npm run test:e2e` across `1440×900`, `1280×800`, `1024×768`, `768×1024`, `430×932`, `390×844`, `360×780` (`scrollWidth <= clientWidth`). |
