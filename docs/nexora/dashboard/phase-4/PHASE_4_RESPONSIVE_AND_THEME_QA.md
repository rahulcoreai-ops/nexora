# PHASE 4 — RESPONSIVE AND THEME QA

## 1. 9-Viewport Dark & Light Matrix (`phase4-qa.mjs` against `next start`)
All **18/18** viewport/theme combinations passed on `/dashboard` with zero horizontal overflow, zero console/page errors, and `canvasCount: 1`:

| Viewport | Dark Overflow / Errors / Canvas | Light Overflow / Errors / Canvas |
|---|---|---|
| `1920x1080` | `false` / `0` / `1` | `false` / `0` / `1` |
| `1728x1117` | `false` / `0` / `1` | `false` / `0` / `1` |
| `1440x900` | `false` / `0` / `1` | `false` / `0` / `1` |
| `1280x800` | `false` / `0` / `1` | `false` / `0` / `1` |
| `1024x768` | `false` / `0` / `1` | `false` / `0` / `1` |
| `768x1024` | `false` / `0` / `1` | `false` / `0` / `1` |
| `430x932` | `false` / `0` / `1` | `false` / `0` / `1` |
| `390x844` | `false` / `0` / `1` | `false` / `0` / `1` |
| `360x780` | `false` / `0` / `1` | `false` / `0` / `1` |

- `prodSwitcherHidden: true` confirmed in production build.
