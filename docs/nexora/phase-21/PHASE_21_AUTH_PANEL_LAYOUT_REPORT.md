# Phase 21 — Auth Panel Layout Report

**Component:** `src/components/auth/auth-panel.tsx`

## 1. Stationary Outer Geometry & Clearance

- Desktop outer card retains `lg:h-[754px]` (`flex flex-col`), keeping the outer frame stationary across `Sign In (Password)`, `Sign In (Email OTP)`, `Create Account`, and `Forgot Password`.
- Inner form region uses `<motion.div key={...}>` (`190ms` fade+slide) above the bottom `auth-alternative-section` and `mt-auto` security footer.
- Compact social buttons (`h-9`) and tuned `Create Account` vertical spacing (`space-y-2.5`) ensure clean clearance between `Create Account →`, `OR CONTINUE WITH`, the social row, and the security footer.

## 2. Measured Outer Heights (`phase21-qa.mjs`)

| Viewport Tier | Password | Email OTP | Create Account | Forgot Password |
|---|---|---|---|---|
| Desktop (`1920x1080`, `1440x900`, `1280x800`, `1024x768`) | `754px` | `754px` | `754px` | `754px` |
| Tablet (`768x1024`) | `614px` | `536px` | `695px` | `372px` |
| Mobile (`390x844`) | `619px` | `541px` | `714px` | `377px` |

Desktop variance across all 4 modes: `0px`.
