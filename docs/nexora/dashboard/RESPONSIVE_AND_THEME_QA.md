# NEXORA Customer Dashboard — Responsive & Theme QA Report

**Script:** `/Users/apple/.gemini/antigravity/brain/83497727-30e4-4c26-9555-7423656cf4b1/scratch/dashboard-qa.mjs`  
**Matrix:** 9 viewports × 2 themes (`dark`, `light`) = 18 browser runs

## 1. Measured Matrix

| Viewport | Theme | Canvas Count | Overflow | Console/Page Errors |
|---|---|---|---|---|
| `1920x1080` | Dark & Light | `1` | `false` | `0` |
| `1728x1117` | Dark & Light | `1` | `false` | `0` |
| `1440x900` | Dark & Light | `1` | `false` | `0` |
| `1280x800` | Dark & Light | `1` | `false` | `0` |
| `1024x768` | Dark & Light | `1` | `false` | `0` |
| `768x1024` | Dark & Light | `1` | `false` | `0` |
| `430x932` | Dark & Light | `1` | `false` | `0` |
| `390x844` | Dark & Light | `1` | `false` | `0` |
| `360x780` | Dark & Light | `1` | `false` | `0` |

## 2. Visual Inspection & Fixes Applied

- **FloatingChatbot Overlap Fixed:** Hid `FloatingChatbot` on `/dashboard*` routes so the bottom-right composer Send button (`↑`) is completely unoccluded on desktop and mobile.
- **Mobile Header & Welcome Grid:** Added `whitespace-nowrap` on the `AI Workspace` header selector and `overflow-y-auto` + `grid-cols-2` feature cards on mobile (`390x844`), verified visually in `desktop-1440-dashboard-dark.png` and `mobile-390-dashboard-dark.png`.
