# Phase 25 — Security Footer Spacing

**Element:** `[data-testid="auth-security-footer"]` in `src/components/auth/auth-panel.tsx`

## 1. Applied Changes

- Removed `border-t border-nx-border/65` and `pt-3` so no horizontal line renders beneath the authentication methods row.
- Applied `mt-3.5` (`14px` vertical spacing in modal mode; `mt-auto pt-4` in `variant="page"`) between the authentication methods row and the security footer.
- Preserved centered horizontal alignment (`justify-center`), `gap-2` (`8px` between the `14px` shield-check icon and text), and restrained secondary text color (`text-nx-text-secondary/85`).
