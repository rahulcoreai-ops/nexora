# NEXORA — Phase 3.8 Live Browser Audit (`http://localhost:3000`)

**Inspection Target:** Live local development server (`PID 1787` listening on port `3000`) in headed Chromium (`1440×900`)  
**Audit Tool:** `scratch/audit_p38_live.mjs` (`domcontentloaded` + `3200 ms` settle + full-page section walkthrough)

---

## 1. Live Section Dimensions (`1440×900` Headed Chromium)

| Section | Selector | Rendered Width × Height | Padding Top / Bottom | Notes |
| --- | --- | --- | --- | --- |
| Hero | `#top` | `1440 × 843 px` | `80px / 80px` | Immediate SVG Globe -> R3F 3D particle morph works cleanly |
| How It Works | `#how-it-works` | `1440 × 824 px` | `96px / 96px` | 4 cards align smoothly across streams |
| Adaptive Intelligence | `#adaptive-intelligence` | `1440 × 757 px` | `80px / 80px` | Distinct memory scope inspector (`4/4 Scopes Active`) |
| **AI Workspace** | `#workspace` | **`1440 × 1152 px`** | `80px / 80px` | **OVERSIZED:** Preview frame measures **`924 × 991 px`** (taller than `900 px` viewport!) |
| Academy | `#academy` | `1440 × 685 px` | `80px / 80px` | Intact |
| Playground | `#playground` | `1440 × 903 px` | `80px / 80px` | Intact |
| Devices | `#devices` | `1440 × 1927 px` | `80px / 80px` | Intact |
| Pricing | `#pricing` | `1440 × 808 px` | `80px / 80px` | River properly muted behind cards |
| Footer | `footer` | `1440 × 301 px` | `48px / 48px` | Clean & calm |

- **Document Geometry:** `docScrollWidth: 1440 px` (`innerWidth: 1440 px`, `0 px` overflow), total document height **`8628 px`**.
- **Adaptive Intelligence -> AI Workspace Seam:** `adaptiveBottomToWorkspaceTopPx: 0 px` (border separator sits flush between sections). Left AI Workspace heading measured `356 × 171 px`; right `[data-testid="workspace-showcase-app"]` measured **`924 × 991 px`**.
- **River Canvas Live State:** `data-river-engine="r3f-webgl"`, `data-river-lifecycle="RIVER_ACTIVE"`, `data-motion-state="ACTIVE_SCROLL"`.

---

## 2. Visual & UX Findings from Live Inspection

1. **AI Workspace Oversized Height (`1152 px` section / `991 px` workspace frame):**
   - `before-workspace.png` and `before-adaptive-workspace-seam.png` show that stacking Prompt Composer + 4-step Discovery Pipeline + Refinement Preview + Simulated Workflow Output simultaneously on the center pane, alongside stacked `Prompt Coach` (6 diagnostics + checklist) and `Requirement Discovery` (4 rows) on the right inspector, forces the workspace preview to `991 px` tall—nearly `100 px` taller than the entire `900 px` laptop/desktop viewport. Users cannot see the full workspace story without vertical scrolling inside the section.
   - The left editorial column stacks 4 large highlight cards (`Intelligent Prompt Input`, `Prompt Coach`, `Project Context`, `Iterative Refinement`), further stretching vertical mass.
2. **Lack of Guided Interactive Demonstration Cursor:**
   - The workspace currently awaits manual clicks with no self-explanatory animated pointer walkthrough demonstrating `Scope selection -> Goal typing -> Run -> Discovery -> Coach -> Improved Prompt / Compare`.
3. **Browser Console Errors Observed:**
   - **Live headed Chromium log:** `1` console error (`Failed to load resource: the server responded with a status of 404 (Not Found)`) because `src/app/` has no `icon.svg` / `favicon.ico` route.
   - **User-reported R3F runtime error:**
     `TypeError: Cannot set properties of undefined (setting 'value')` at `u.uHasActiveWake.value = hasActiveWake` (`src/components/river/r3f/river-particles-3d.tsx`).
     - **Root Cause:** ShaderMaterial uniform entries were declared ad-hoc inside `RiverParticles3D`'s `useEffect` rather than enforced by a single canonical factory/contract exported from `river-shaders.ts`. Under dev-server Fast Refresh / HMR (`localhost:3000` reloading modules independently while a mounted `ShaderMaterial` or recreated instance retained an older `uniforms` object across unchanged dependency keys `[controllerStateRef, gl, quality, themeMode, tier]`), `materialRef.current.uniforms` lacked `uHasActiveWake` (or newly added uniforms), causing `useFrame` to dereference `u.uHasActiveWake` (`undefined`). No regression test previously checked that every GLSL uniform declared in `river-shaders.ts` is initialized in `ShaderMaterial.uniforms`.

---

## 3. Remediation Plan (Phase 3.8)

1. **Fix Uniform Contract Permanently (Part 2):** Extract a single typed `createRiverShaderUniforms(...)` + `ensureRiverShaderUniforms(...)` + `RIVER_REQUIRED_UNIFORM_KEYS` contract into `river-shaders.ts`, invoke it cleanly on creation, recreation, HMR sync, and WebGL context restoration inside `river-particles-3d.tsx`, add a strict regression unit test verifying 100% GLSL-to-CPU uniform parity, and add `src/app/icon.svg` to eliminate the favicon `404`.
2. **Compact AI Workspace Design by ~35–45% (Part 3):** Target **`~480–560 px`** workspace preview height (`~32–34%` left editorial column with `<= 3` compact benefit pills; `~66–68%` compact workspace with tabbed right inspector switching cleanly between `Prompt Coach`, `Discovery`, and `Output & Context` instead of stacking all panels at full height simultaneously).
3. **Element-Anchored Animated Demo Cursor (Part 4–5):** Add an authentic SVG mouse cursor layer (`pointer-events: none`) inside the workspace anchored dynamically via DOM element `refs` + `ResizeObserver` (`Web App` -> Composer typing -> `Run` -> Discovery stages -> `Prompt Coach` -> `Compare` / `Use This Prompt`), interruptible immediately by any real user interaction, paired with `Replay Demo` / `Pause Demo` controls, mobile touch indicator fallback, and `prefers-reduced-motion` support.
