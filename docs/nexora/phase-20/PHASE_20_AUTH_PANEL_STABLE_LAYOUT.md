# Phase 20 — Auth Panel Stable Layout Report

**Component:** `src/components/auth/auth-panel.tsx`

## 1. Root Cause of Previous Height Instability

Switching between authentication modes (`Sign In` Password, `Sign In` Email OTP, `Create Account`, and `Forgot Password`) previously caused the outer glass card height to expand and contract dynamically, shifting the security footer and surrounding page alignment.

## 2. Architectural Fix

- **Stationary Outer Frame:** `AuthPanel` uses a fixed desktop outer height (`lg:h-[754px]`, `flex flex-col`) while preserving natural flow on tablet and mobile viewports (`< lg`).
- **Bottom-Pinned Footer:** The enterprise security footer (`mt-auto`) remains anchored at the bottom of the outer card across all desktop modes.
- **Initial Height Calibration:** During visual QA at `lg:h-[710px]`, `signup-dark.png` revealed a ~16px overlap between the `Create Account →` CTA button and the security footer. Increasing the desktop height to `lg:h-[754px]` resolved the overlap with ~28px clearance.

## 3. Measured Desktop Height Parity (`phase20-qa.mjs`)

Across all 4 desktop viewports (`1920x1080`, `1440x900`, `1280x800`, `1024x768`) in both Dark and Light themes:

| Mode | Measured Outer Height |
|---|---|
| Sign In (Password) | `754px` |
| Sign In (Email OTP) | `754px` |
| Create Account | `754px` |
| Forgot Password | `754px` |

Desktop delta across all 4 modes: `0px`.
