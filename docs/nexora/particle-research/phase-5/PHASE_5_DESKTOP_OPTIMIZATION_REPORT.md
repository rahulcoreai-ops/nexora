# Phase 5 — Desktop Optimization Report (Checkpoint D)

**Objective:** Eliminate unnecessary per-frame CPU uniform validation/copies and redundant GLSL trig/power calls without altering visual appearance.

---

## 1. Changes Made

1. **`src/components/river/r3f/river-shaders.ts`:**
   - Added `__nxVerified` fast-path inside `ensureRiverShaderUniforms()` (`L650-L659`, `L724`), eliminating 28+ uniform hash checks per frame once verified.
   - Replaced `pow(1.0 - formLocal, 3.0)` and `pow(mWaveBase, 2.0)` with direct multiplications (`invForm * invForm * invForm` and `mWaveBase * mWaveBase`).
   - Guarded the Phase 4 Checkpoint B organic curl trig block (`cos`/`sin` × 4) behind `if ((appW + expW) > 0.005 && row3D.w < 4.9)` so `Hero`, `How It Works`, `Adaptive Intelligence`, `Pricing`, and `Footer` skip curl math entirely.
2. **`src/components/river/r3f/river-particles-3d.tsx`:**
   - Gated the 10-tap `uWakePos` / `uWakeVel` `Vector4.copy()` loop (`hadActiveWakeRef`) so 20 `Vector4` copies are skipped on idle frames when `hasActiveWake === 0`.

## 2. Before vs. After (`1440×900`, Headed Chromium)

| State | Before Mean `rAF` / GPU | After Mean `rAF` / GPU | Delta |
|---|---|---|---|
| `riverActiveHero` | `21.97 ms` (`1` frame `>50ms`) / `0.414 ms` | `21.64 ms` (`0` frames `>50ms`) / `0.420 ms` | `-0.33 ms` mean, `0` spikes `>50ms` |
| `aiWorkspace` | `17.80 ms` (`5` frames `>33ms`) / `0.270 ms` | `17.66 ms` (`3` frames `>33ms`) / `0.253 ms` | `-0.14 ms` mean, `-40%` `>33ms` frames |
| `footer` / `chatbotOpen` | `34.97 ms` / `36.82 ms` | `34.87 ms` / `39.15 ms` | Compositor-bound (`backdrop-filter` over `fixed` canvas) |

## 3. Rollback
Revert `__nxVerified` / `if ((appW + expW) > 0.005 ...)` in `river-shaders.ts` and `hadActiveWakeRef` in `river-particles-3d.tsx`.
