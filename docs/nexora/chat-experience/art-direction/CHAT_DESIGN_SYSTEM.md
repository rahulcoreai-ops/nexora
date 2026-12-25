# CHAT DESIGN SYSTEM

## 1. Color Tokens
- **Dark:** Background `#0B0D0C`, Surface `#141816`, Elevated `#252B27`, Text `#F3F5F2`, Secondary `#A5ADA7`, Border `#2B332E`, Accent `#C7F36B`.
- **Light:** Background `#F6F7F3`, Surface `#FFFFFF`, Text `#171B16`, Secondary `#687168`, Accent `#526B2D`.

## 2. Typography & Hierarchy
- **Assistant Body:** `14.5px`, `leading-[1.7]`, `max-w-[740px]` editorial column.
- **User Bubble:** `14px`, `leading-[1.6]`, `max-w-[78%] sm:max-w-[68%]`, subtle surface `bg-nx-surface/90 border-nx-border/75`.
- **Activity Bar:** `12px` compact row with `1.5px` status dot and monospace duration (`0.32s`).

## 3. Motion & Reduced Motion
- Entrance transitions use `160ms` ease-out `[0.22, 1, 0.36, 1]` and are disabled automatically when `useReducedMotion()` is true.
