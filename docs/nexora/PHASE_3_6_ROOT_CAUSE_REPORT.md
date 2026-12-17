# NEXORA — Phase 3.6 Root-Cause Audit Report

**Audit Date:** December 2026  
**Baseline Commit:** `00ded9e` (`feat: add NEXORA River of Intelligence R3F engine and Globe morph`) + Phase 3.5 uncommitted work in working tree  
**Verified Servers:** Production (`next start -p 3100`) & Development (`next dev` on `localhost:3000`, Next.js 16.5.1 Turbopack)  
**Clean Browser Profile:** Headed Google Chrome (Playwright, extensions disabled)

---

## 1. Executive Finding

Reproducing the exact user refresh sequence in both **Next.js Production** (`next start`, JS enabled & JS disabled) and **Next.js Development** (`next dev`) confirms why the first refresh state (`6.04.11 PM`) renders **sparse, scattered chartreuse/olive dots instead of an immediately recognizable Particle Globe**, while subsequent frames (`6.04.19 PM` → `6.04.27 PM`) solidify into a partial glowing dome and then morph into the River of Intelligence.

This defect is **not** a missing canvas or a failed R3F mount (`consoleErrors: []`, `consoleWarnings: []`, `canvasSize: 1440x900` in both production and dev). Instead, it stems from **three interacting visual and shader root causes**:

1. **Severe Hero Workspace Occlusion (>65–70% of the Globe is covered on desktop):** Both the SSR SVG Bootstrap Globe and the 3D WebGL Globe are positioned almost centered behind the left edge of `NexoraWorkspacePreview`, whose opaque `.nx-glass-shell` hides everything to the right of `x = 669px`. Only a narrow left crescent of points peeks out, reading visually as scattered dust along a card border rather than a sphere.
2. **Destructive Early `swirlSeed` Scatter in `GLOBE_FORMING` (`river-shaders.ts`):** During `uFormationProgress = 0.24..0.55`, the vertex shader shrinks the unit sphere to `mix(0.14, 1.0, formEase)` while adding `±0.34 * (1 - formEase)` spatial scatter per particle. At `formEase = 0.24`, scatter noise is ~75% of the sphere radius, exploding the early silhouette into an irregular cloud until `GLOBE_ACTIVE` arrives (`t ≈ 500ms+`).
3. **Low Structural Cueing in the SSR SVG Fallback (`river-fallback.tsx`):** `DESKTOP_GLOBE_DOTS` currently emits only `305` SVG `<circle>` nodes across `1.2..2.1px` radius at `0.16..0.56` opacity—and more than two-thirds of those sit under the Workspace preview. With JS disabled or prior to GPU handoff (`t = 0..250ms`), the visible crescent contains under ~100 dim dots, failing the immediate recognizable-Globe requirement.

---

## 2. Reproduction & Layout Bounding Evidence

### 2.1 Production (`next start -p 3100`) & Development (`localhost:3000`) Trace

| Target Capture | Env | Engine (`data-river-engine`) | Lifecycle (`data-river-lifecycle`) | Overlay Status | SVG Circles | Canvas Size | Visual Observation (Verified Screenshots) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `t = 200ms` (No-JS) | Prod | `ssr-globe-bootstrap` | `BOOTSTRAP` | `primary` | `305` | `null` | Faint scattered olive/chartreuse crescent peeking left of Workspace bezel (`x < 669px`); right 70% covered. |
| `t = 100ms` | Prod | `r3f-webgl` | `GLOBE_FORMING` | `fading` | `305` | `1440×900` | Jagged bright cluster protruding left of Workspace card; spherical outline broken by `swirlSeed` noise. |
| `t = 250ms` | Prod | `r3f-webgl` | `GLOBE_FORMING` | `none` | `0` | `1440×900` | Tighter dot cluster still clipped along Workspace left border (`669px`). |
| `t = 500ms` | Prod | `r3f-webgl` | `GLOBE_ACTIVE` | `none` | `0` | `1440×900` | High-density curved left hemisphere (`x ≈ 520..669px`); full right hemisphere invisible beneath card. |
| `t = 250ms` | Dev | `ssr-globe-bootstrap` | `BOOTSTRAP` | `primary` | `305` | `null` | Matches Prod No-JS crescent occlusion identically. |
| `t = 500ms` | Dev | `ssr-globe-bootstrap` | `BOOTSTRAP` | `primary` | `305` | `null` | StrictMode double-invoke safe; zero errors/warnings before dynamic chunk settles. |
| `t = 1000ms` | Dev | `r3f-webgl` | `GLOBE_FORMING` | `active` | `305` | `1440×900` | WebGL active, zero console errors (`consoleErrors: []`, `consoleWarnings: []`). |

### 2.2 Measured Hero Bounding Boxes Across Viewports (`dev-and-bounds.json`)

| Viewport | `nav.bottom` | `heroLeftCol` (`x`, `y`) | `#hero-heading` (`x`, `y`) | Workspace Preview (`x`, `y`) | Clear Unoccluded Opening |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1440×900` | `78px` | `72..579px`, `286..712px` | `72..579px`, `336..460px` | `669..1390px`, `137..817px` | Upper-center pocket (`x ≈ 360..665px`, `y ≈ 84..330px`) above headline & left of Workspace |
| `1280×800` | `78px` | `32..506px`, `286..712px` | `32..506px`, `336..460px` | `593..1268px`, `139..817px` | Upper-center pocket (`x ≈ 330..590px`, `y ≈ 82..330px`) |
| `1024×768` | `78px` | `32..409px`, `294..792px` | `32..409px`, `344..469px` | `471..1007px`, `143..906px` | Upper-center pocket (`x ≈ 230..470px`, `y ≈ 80..336px`) |
| `768×1024` | `74px` | `24..744px`, `130..531px` | `24..744px`, `180..280px` | `33..754px`, `566..1221px` | Upper-right quadrant of hero fold (`x ≈ 450..740px`, `y ≈ 110..480px`) |
| `390×844` | `68px` | `16..374px`, `108..552px` | `16..374px`, `158..241px` | `16..374px`, `592..1235px` | Subtle upper-center / lower-hero balance avoiding main headline/CTA obstruction |

---

## 3. Root-Cause Technical Breakdown

### Root Cause 1 — Coordinate & Occlusion Mismatch (`river-globe-geometry.ts` & `river-fallback.tsx`)
- PerspectiveCamera in `river-canvas-3d.tsx` uses `fov: 42°`, giving `2 * tan(21°) = 0.767728` vertical world height per unit `camZ`.
- At `desktop` (`camZ = 9.8`), viewport height is `7.5237` world units (`119.62 px/unit` at `1440×900`).
- Current `RIVER_GLOBE_TIER_PROFILES.desktop` (`centerWorldX: 0.14`, `centerWorldY: 0.06`, `radiusWorld: 1.78`) projects with camera look-at offset (`lookTarget.x = 0.28 * 0.14 = 0.0392`) to **`cx ≈ 732px, cy ≈ 445px, r ≈ 213px`** (`x = 519..945px`).
- Current SVG `DESKTOP_GLOBE_DOTS` (`cx = 742, cy = 438, r = 178`) spans `x = 564..920px`.
- Because `NexoraWorkspacePreview` occupies `x = 669..1390px` at `z-index` above the fixed background canvas (`z-0`), **over 65–70% of both Globes is hidden behind the preview card**.

### Root Cause 2 — Early `GLOBE_FORMING` Swirl Scatter (`river-shaders.ts`)
- Lines `119–124` (Globe fast path) and `343–348` (Morph vertex path):
  ```glsl
  vec3 swirlSeed = vec3(cos(aPhase + uGlobeRotation * 0.4), sin(aPhase * 1.3), sin(aZSeed * 3.14159)) * (0.34 * (1.0 - formEase));
  vec3 gTarget = gTilted * breathScale * mix(0.14, 1.0, formEase) + swirlSeed;
  ```
- Combined with `DEFAULT_RIVER_LOADING_CONFIG` starting at `formationProgress = 0.24`, individual staggered particles start shrunk (`0.14..0.38`) with random 3D offset magnitude `±0.34 * 0.76 ≈ ±0.26`—nearly equal to the shrunken sphere radius itself.
- Consequently, the first WebGL frames immediately after handoff read as a chaotic particle cloud instead of a crisp sphere subtly breathing/condensing into focus (`improve-animations`: transform/formation motion must enter from `0.80–0.90` structural coherence, never `0.14` + isotropic jitter).

### Root Cause 3 — Sparse Low-Contrast SSR Bootstrap Silhouette (`river-fallback.tsx`)
- `projectGlobeDots` currently skips mist (`layer === 4`) and distributes `305` flat circles (`r = 1.2..2.1px`) uniformly across an occluded disk without front-hemisphere rim emphasis or equatorial filament clustering.
- Against `#F6F7F3` Light Ivory and beneath backdrop overlays, small low-opacity circles fall below instant visual Gestalt threshold until high-density GPU points fill in.

### Root Cause 4 — Extension Error Investigation (`chrome-extension://.../installHook.js`)
- Across both Production (`next start`) and Development (`next dev`) runs in clean Playwright Chrome (extensions disabled), `consoleErrors` and `pageerror` counts were **`0`** across all lifecycle states (`BOOTSTRAP` → `GLOBE_FORMING` → `GLOBE_ACTIVE` → `MORPHING_TO_RIVER` → `RIVER_ACTIVE`).
- The supplied `chrome-extension://.../installHook.js` trace originates from a browser React DevTools extension hook in the user's personal profile, not an uncaught exception thrown by NEXORA's React tree or Three.js renderer.

---

## 4. Measurable Acceptance Criteria for Remediation

1. **Immediate First-Frame Recognition (`t = 0ms` / No-JS & `t = 100–250ms`):** ≥85% of the Globe silhouette is unobstructed on desktop (`1440×900`, `1280×800`, `1024×768`), tablet (`768×1024`), and mobile (`430×932`, `390×844`, `360×780`), clearly reading as a 3D multi-layered sphere without touching `#hero-heading` or hiding behind `NexoraWorkspacePreview`.
2. **Coherent `GLOBE_FORMING` (`river-shaders.ts`):** Spherical coherence starts at `>= 0.76` scale with tangential rotational settle (`<= 0.08` radial drift) so the sphere silhouette is crisp from GPU frame 1.
3. **Aligned Cross-Dissolve:** SSR SVG Bootstrap `(cx, cy, r)` matches projected WebGL Globe coordinates within `≤ 12px` across viewport tiers, with subtle depth-weighted limb/equator particles (`~480` visible nodes desktop Light/Dark crisp contrast) so static-to-WebGL handoff has zero positional jump or dark gap.
4. **Shared Identity & Performance Parity:** Zero duplicate canvases, single `THREE.Points` draw call preserved, `uMorphProgress` sweeps smoothly into Hero → How It Works without breaking River section symmetry or dropping frame smoothness.
