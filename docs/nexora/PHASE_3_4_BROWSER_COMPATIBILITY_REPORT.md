# NEXORA — Phase 3.4: Browser Compatibility, Accessibility & Fallback Report

## 1. Test Coverage Matrix

| Environment / Scenario | Result | Observed Lifecycle / Backend | Notes |
| --- | --- | --- | --- |
| **Headed Google Chrome (`ANGLE Metal AMD Radeon Pro 5300M`)** | **Pass (`0` errors, `0` warnings)** | `r3f-webgl`: `GLOBE_FORMING -> GLOBE_ACTIVE -> READY_TO_MORPH -> MORPHING_TO_RIVER -> RIVER_ACTIVE` | Verified on `1440×900` (Dark & Light), `390×844`, and `360×800`. |
| **Playwright Chromium (`chromium-1259`, Headless)** | **Pass (`15/15` E2E)** | Full lifecycle, reload, internal nav, scroll sync | Headless software GL logs Chromium's internal `GPU stall due to ReadPixels` on headless WebGL compositing only; zero React/Three/application warnings (`0` errors in Headed Chrome). |
| **Reduced Motion (`prefers-reduced-motion: reduce`)** | **Pass (Unit + E2E + Perf)** | `reduced-static` / `REDUCED_MOTION` | Downloads `0 KB` Three/R3F JS (`248.5 KB` total JS), skips Globe & morph cleanly, zero RAF loop. |
| **WebGL Unavailable (`getContext('webgl2'\|'webgl') => null`)** | **Pass (Unit + E2E)** | `STATIC_FALLBACK` -> Canvas 2D `<canvas>` | Switches automatically to `RiverOfIntelligenceCanvas` without blocking or blanking the Hero. |
| **WebGL Context Loss (`webglcontextlost`)** | **Implemented & Guarded** | `markFallback("webgl-context-lost")` | Calls `event.preventDefault()` and invokes Canvas 2D fallback cleanly. |
| **Pre-Scrolled / Rapid Scroll During Init** | **Pass (`E2E #15` + Unit)** | Accelerates morph / bypasses straight to `RIVER_ACTIVE` | Never resets `window.scrollY` (`>= 900px` preserved cleanly) and renders exactly `1` `<canvas>`. |
| **Page Reload vs Internal SPA Navigation** | **Pass (`E2E #15` + Unit)** | Reload replays cleanly with 1 `<canvas>`; `#pricing` anchor stays `RIVER_ACTIVE` | Module-scoped SPA intro completion resets on hard browser reload while skipping duplicate replays on in-app navigation. |
| **Safari / WebKit & Firefox** | **Not Executed Automatedly** | Unverified directly | Playwright `webkit` and `firefox` binaries were absent (`ms-playwright/webkit-2405`, `firefox-1586` not installed on this host). |

---

## 2. Accessibility & Resource Safety Checks

- Canvas host carries `aria-hidden="true"`, `pointer-events-none`, and does not enter keyboard tab order (`WorkspaceSearchDialog`, `ThemeToggle`, CTA links, Workflow cards, Playground buttons all retain full focus and clickability).
- Total WebGL vertex attributes per particle = `13` (`position` + `aYNorm..aGlobeSeed`), staying strictly within WebGL1/WebGL2 guaranteed `MAX_VERTEX_ATTRIBS = 16`.
- Unmount cleanup disposes `BufferGeometry`, `ShaderMaterial`, `DataTexture`, WebGL listeners, `ResizeObserver`, `MutationObserver`, visibility listeners, pointer listeners, and Motion subscriptions (`vitest` verified).
