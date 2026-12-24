# Phase 22 — Responsive and Theme QA Report

**Script:** `/Users/apple/.gemini/antigravity/brain/83497727-30e4-4c26-9555-7423656cf4b1/scratch/phase22-qa.mjs`  
**Themes:** Dark & Light  
**Viewports:** 8 viewports × 2 themes = 16 browser runs

## 1. Measured Matrix (`phase22-qa.mjs`)

| Viewport | Theme | Dialog Size (Sign In) | Scroll Locked / Restored | Overflow | Errors |
|---|---|---|---|---|---|
| `1920x1080` | Dark & Light | `500 × 614px` | `true` / `true` | `false` | `0` |
| `1440x900` | Dark & Light | `500 × 614px` | `true` / `true` | `false` | `0` |
| `1280x800` | Dark & Light | `500 × 614px` | `true` / `true` | `false` | `0` |
| `1024x768` | Dark & Light | `500 × 614px` | `true` / `true` | `false` | `0` |
| `768x1024` | Dark & Light | `500 × 695px` | `true` / `true` | `false` | `0` |
| `430x932` | Dark & Light | `406 × 683px` | `true` / `true` | `false` | `0` |
| `390x844` | Dark & Light | `366 × 698px` | `true` / `true` | `false` | `0` |
| `360x780` | Dark & Light | `336 × 686px` | `true` / `true` | `false` | `0` |

## 2. Visual Inspection

Inspected Dark & Light desktop (`1440x900`) screenshots for Password, Email OTP, and Create Account, plus Dark & Light mobile (`390x844`) screenshots. Confirmed `14px` blurred landing page behind the centered `500px` Liquid Glass modal, clean bottom OAuth/OTP placement, zero clipping, and zero horizontal overflow.
