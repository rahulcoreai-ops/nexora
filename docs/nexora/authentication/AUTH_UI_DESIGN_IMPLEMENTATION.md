# NEXORA — Authentication UI Design Implementation

## 1. Visual Parity with Reference
Implemented a full-viewport two-column split-screen authentication experience (`src/components/auth/auth-shell.tsx`, `auth-brand-showcase.tsx`, `auth-panel.tsx`, `auth-social-row.tsx`) faithfully reproducing the supplied reference image:
- **Left Panel (`54fr`):** Brand header (`NEXORA | ADAPTIVE AI WORKSPACE`), `✦ A Unified AI Ecosystem` pill badge, `"Your ideas deserve a smarter workspace."` headline (`workspace.` in Muted Chartreuse), supporting copy, 6 floating product cards (`AI Workspace`, `Prompt Coach`, `Academy`, focal `Prompt Library`, `Projects`, `Playground`) on an elliptical orbital CSS platform, and 3 bottom feature highlights (`Create Faster`, `Learn Systematically`, `Work Together`).
- **Right Panel (`46fr`):** Translucent Obsidian/Ivory glass card (`.nx-auth-card-glass`) with centered NEXORA branding, `Sign In` / `Create Account` segmented control, **single horizontal row** of `Google`, `GitHub`, and `Microsoft` buttons (`grid-cols-3`), `OR SIGN IN WITH` divider, `Password` / `Email OTP` segmented control, Email & Password inputs with show/hide toggle and `Forgot password?`, `Keep me signed in`, full-width `Sign In →` CTA, and Shield security footer.
- **Zero Role Selectors:** No role dropdown or user-type selector exists anywhere in the UI.
