# Phase 9 — Theme & Responsive Continuity QA

## 1. 7-Viewport Matrix (`phase9-verify.json`)
All 7 viewports transitioned to `engine="r3f-webgl"`, `lifecycle="GLOBE_ACTIVE"`, `overlay=null` with `errCount: 0`:
- `desktop-1440` (`1440×900`): `box: 1440×900`, `errCount: 0`
- `laptop-1280` (`1280×800`): `box: 1280×800`, `errCount: 0`
- `tablet-land-1024` (`1024×768`): `box: 1024×768`, `errCount: 0`
- `tablet-port-768` (`768×1024`): `box: 768×1024`, `errCount: 0`
- `mobile-430` (`430×932`): `box: 430×932`, `errCount: 0`
- `mobile-390` (`390×844`): `box: 390×844`, `errCount: 0`, `canvasW: 390` (`maxDpr = 1` preserved)
- `mobile-360` (`360×780`): `box: 360×780`, `errCount: 0`

## 2. Theme Parity (Light & Dark)
- `RiverStaticFallback` uses CSS custom properties `var(--nx-accent)` and `var(--nx-text-secondary)`, automatically adapting to both Light (`data-theme="light"`) and Dark (`data-theme="dark"`) themes at first paint before WebGL mounts.
- Verified Light theme initial SSR paint and `GLOBE_ACTIVE` WebGL state in headed Chromium (`desktopLight.theme = "light"`, `lifecycle = "GLOBE_ACTIVE"`).
