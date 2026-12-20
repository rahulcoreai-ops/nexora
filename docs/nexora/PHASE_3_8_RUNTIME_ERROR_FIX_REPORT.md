# NEXORA — Phase 3.8 Runtime Error Investigation & Fix Report

**Reported Error:** `TypeError: Cannot set properties of undefined (setting 'value')` on `u.uHasActiveWake.value = hasActiveWake` in `src/components/river/r3f/river-particles-3d.tsx`  
**Secondary Console Error Found During Live Audit (`http://localhost:3000`):** HTTP `404 (Not Found)` on browser favicon request.

---

## 1. Root Cause Analysis

1. **Missing Canonical Uniform Contract (`uHasActiveWake` Crash):**
   - Uniform definitions were constructed inside an inline object literal in `RiverParticles3D` (`river-particles-3d.tsx`), separate from GLSL `uniform` declarations in `river-shaders.ts`.
   - When modules reloaded under Fast Refresh / HMR (`next dev` on `localhost:3000`) or when `ShaderMaterial` retained an older `uniforms` map across unchanged `[controllerStateRef, gl, quality, themeMode, tier]` dependencies, `u.uHasActiveWake` was absent from `mat.uniforms`, throwing `TypeError` every `useFrame` tick.
   - No unit test verified 100% uniform parity between GLSL sources and `ShaderMaterial` uniform keys.
2. **Favicon `404`:** `src/app/` contained no `icon.svg` or `favicon.ico`, causing headed Chrome to log a `404` resource error on load.

---

## 2. Implemented Fixes

- **Canonical Factory & Self-Healing Contract (`src/components/river/r3f/river-shaders.ts`):**
  - Exported `RiverShaderUniformSeed`, `RiverShaderUniformMap`, `createRiverShaderUniforms(seed)`, and `ensureRiverShaderUniforms(uniforms, fallbackTex)`.
  - Replaced the inline uniform literal in `src/components/river/r3f/river-particles-3d.tsx` with `createRiverShaderUniforms(...)`, ensured `ensureRiverShaderUniforms(mat.uniforms, tex)` repairs any incomplete uniform map in `useFrame` (never hiding missing uniforms with optional chaining), and attached `webglcontextrestored` listener on `gl.domElement` to re-upload the `128×4` LUT texture safely.
- **App Icon Added (`src/app/icon.svg`):** Added matching static SVG monogram mark (`#141816` / `#C7F36B`).
- **Regression Test Added (`src/tests/river-r3f.test.tsx`):** Parses every `uniform <type> <name>` from `RIVER_VERTEX_SHADER` and `RIVER_FRAGMENT_SHADER`, asserts 100% key initialization (`including uHasActiveWake`), and tests `ensureRiverShaderUniforms` against a simulated stale HMR uniform object.

---

## 3. Live Verification Results (`http://localhost:3000` & E2E)

- Headed Chromium reload + scroll + pointer sweep on live `http://localhost:3000` (`task-1917`): **`consoleErrors: []` (`0`)**, **`pageErrors: []` (`0`)**, **`failed: []` (`0`)**, `lifecycle: "RIVER_ACTIVE"`.
- Vitest `river-r3f.test.tsx`: **`7/7`** tests passing (including uniform parity regression test).
- Playwright E2E `webglcontextlost` & `?river=2d` recovery test (`e2e/landing.spec.ts`): **Passed**.
