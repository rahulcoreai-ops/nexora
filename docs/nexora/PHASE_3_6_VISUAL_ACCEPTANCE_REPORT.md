# NEXORA — Phase 3.6 Visual Acceptance Report

## 1. Visual Comparison (Before vs After Phase 3.6)

Inspected directly in Headed Google Chrome against Next.js Production (`next start -p 3100`) and Development (`localhost:3000`):

### Before Phase 3.6 Baseline (`repro-prod-nojs-t200.png`, `repro-prod-dark-t100.png`, `repro-dev-dark-t500.png`)
- **Desktop (`1440×900`):** Globe centered around `(x = 732..742, y = 438..445)` placed ~70% of the sphere behind `NexoraWorkspacePreview` (`preview.left = 669px`), exposing only a narrow crescent of dim olive/chartreuse dots (`305` SVG circles).
- **Early WebGL (`GLOBE_FORMING`):** Radial `swirlSeed` scatter broke the visible crescent into an irregular particle spray until `GLOBE_ACTIVE`.

### After Phase 3.6 Remediation (`verify-p36/*.png`)
- **JS-Disabled / First HTML Paint (`nojs-desktop-1440.png`, `nojs-tablet-768.png`, `nojs-mobile-390.png`):**
  - Renders `495` SVG `<circle>` nodes in Desktop, aligned at `(524, 246, r = 127)` inside the clean architectural pocket below the Navbar (`nav.bottom = 78px`), above `#hero-heading` (`top = 336px`), and left of `NexoraWorkspacePreview` (`left = 669px`).
  - Depth-weighted opacity and spherical limb emphasis yield an immediately recognizable tilted Fibonacci 3D sphere on Dark `#0B0D0C` and Light `#F6F7F3` with zero hard opaque disc or card collision.
- **GPU Handoff & Globe Active (`prod-dark-t250.png`, `prod-dark-t500.png`, `prod-light-t500.png`, `prod-light-t1000.png`):**
  - Seamless 300ms opacity cross-dissolve replaces the SSR SVG Globe with the 3D `THREE.Points` GPU Globe in the exact same coordinates.
  - No early scatter explosion (`mix(0.76, 1.0, formEase)` + tangential swirl); Chartreuse (`#C7F36B`) and Light Olive (`#526B2D`) particles display layered shell depth and gentle rotational wave luminance.
- **Slow 3G (`slow3g-t900.png`):**
  - While deferred R3F/Three chunks transfer over throttled Slow 3G (`350ms` latency, `55 KB/s`), the SSR SVG Globe remains crisp and visible behind the Hero composition with zero blank background interval.
- **Globe-to-River Morph (`prod-dark-morph-25.png` → `prod-dark-morph-55.png` → `prod-dark-river-active.png`):**
  - Identical particles unwind smoothly out of the upper-left-center sphere into the braided diagonal Hero River stream passing cleanly behind `NexoraWorkspacePreview`.
- **Responsive Viewports (`1440×900`, `1280×800`, `1024×768`, `768×1024`, `430×932`, `390×844`, `360×780`):**
  - `0` horizontal overflows across all 7 breakpoints; tablet orb (`768×1024`) occupies the open right hero shoulder above the stacked preview card; mobile (`360–430px`) renders a restrained compact orb (`globeAlphaScale: 0.46`) preserving Hero headline and body copy legibility.

## 2. Verification Matrix Summary

| State / Theme / Breakpoint | Engine Reported | Visual Verdict | Overlap / Contrast Check |
| :--- | :--- | :--- | :--- |
| `t = 0ms` / No-JS Desktop (`1440×900`) Light | `ssr-globe-bootstrap` | Recognizable 3D Olive Globe | Unoccluded; Navbar clear; Headline crisp |
| `t = 250ms` Desktop (`1440×900`) Dark | `r3f-webgl` (`GLOBE_FORMING`) | Crisp Chartreuse Particle Globe | Aligned with SSR handoff; zero scatter cloud |
| `t = 500–1000ms` Desktop Dark & Light | `r3f-webgl` (`GLOBE_ACTIVE`) | Dense glowing multi-depth sphere | High legibility on Obsidian & Ivory |
| Morph `25%` → `55%` → `RIVER_ACTIVE` | `r3f-webgl` | Continuous GPU unwind into River | Preserves Hero → How It Works braided continuity |
| Tablet (`768×1024`) Dark & No-JS | `r3f-webgl` / `ssr-globe-bootstrap` | Balanced upper-right sphere | 0% Workspace occlusion; copy readable |
| Mobile (`390×844`, `360×780`) Dark & Light | `r3f-webgl` / `ssr-globe-bootstrap` | Compact restrained particle orb | Hero body copy & CTAs legible; `0` overflow |
